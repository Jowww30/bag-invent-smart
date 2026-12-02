import unittest

import app


class AppJsonValidationTests(unittest.TestCase):
    def setUp(self):
        app.app.config['TESTING'] = True
        self.client = app.app.test_client()

    def test_ensemble_endpoint_rejects_empty_json_body(self):
        response = self.client.post(
            '/api/forecast/ensemble',
            data='not-json',
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn('JSON', str(response.get_json()))


if __name__ == '__main__':
    unittest.main()
