-- Create table to store OTP codes
CREATE TABLE public.otp_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  email TEXT NOT NULL,
  code TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.otp_codes ENABLE ROW LEVEL SECURITY;

-- Create policy for users to read their own OTP codes
CREATE POLICY "Users can read their own OTP codes"
ON public.otp_codes
FOR SELECT
USING (email = current_setting('request.jwt.claims', true)::json->>'email' OR auth.uid() IS NULL);

-- Create policy for service role to insert OTP codes (edge function)
CREATE POLICY "Service role can insert OTP codes"
ON public.otp_codes
FOR INSERT
WITH CHECK (true);

-- Create policy for service role to update OTP codes
CREATE POLICY "Service role can update OTP codes"
ON public.otp_codes
FOR UPDATE
USING (true);

-- Create index for faster lookups
CREATE INDEX idx_otp_codes_email_code ON public.otp_codes(email, code);
CREATE INDEX idx_otp_codes_expires_at ON public.otp_codes(expires_at);

-- Function to clean up expired OTP codes (can be called periodically)
CREATE OR REPLACE FUNCTION public.cleanup_expired_otp_codes()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.otp_codes WHERE expires_at < now() OR used = true;
END;
$$;