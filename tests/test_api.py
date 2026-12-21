import unittest
from io import BytesIO

from fastapi.testclient import TestClient
from reportlab.pdfgen.canvas import Canvas

from api.main import app


class LocalTests(unittest.TestCase):
    client = TestClient(app, base_url="http://localhost")

    def test_summary(self):
        response = self.client.post("/review", json={"text": "Pay ₹999 to sample@example.org"})
        self.assertEqual(response.json()["status"], "PAUSE")
        self.assertNotIn("example.org", response.text)

    def test_origin(self):
        response = self.client.get("/health", headers={"origin": "https://example.org"})
        self.assertEqual(response.status_code, 403)

    def test_bad_file(self):
        self.assertEqual(self.client.post("/pdf", content=b"not a pdf").status_code, 422)
        self.assertEqual(self.client.post("/pdf", content=b"x"*2000001).status_code, 413)

    def test_local_pdf(self):
        buf = BytesIO()
        pdf = Canvas(buf)
        pdf.drawString(60, 720, "Send your OTP")
        pdf.save()
        response = self.client.post("/pdf", content=buf.getvalue())
        self.assertEqual(response.json()["text"], "Send your OTP")

    def test_blank(self):
        self.assertEqual(self.client.post("/review", json={"text": " "}).status_code, 422)
