import express from "express";
import nodemailer from "nodemailer";
import multer from "multer";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
if (existsSync(".env")) process.loadEnvFile(".env");
const recipient = "custommygold@gmail.com";
const app = express(),
  {
    SMTP_HOST = "smtp.gmail.com",
    SMTP_PORT = "587",
    SMTP_USER = recipient,
    SMTP_PASS,
    MAIL_FROM = SMTP_USER,
    PORT = 4173,
  } = process.env;
const transport =
  SMTP_HOST && SMTP_USER && SMTP_PASS && MAIL_FROM
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT),
        secure: SMTP_PORT === "465",
        requireTLS: true,
        auth: {
          user: SMTP_USER,
          pass: SMTP_HOST === "smtp.gmail.com" ? SMTP_PASS.replace(/\s/g, "") : SMTP_PASS,
        },
      })
    : null;
const upload = multer({
  limits: { fileSize: 5242880, files: 1, fields: 10, fieldSize: 5000 },
});
app.post(
  "/api/enquiry",
  (req, res, next) =>
    transport ? next() : res.status(503).json({ sent: false }),
  upload.single("reference"),
  async (req, res) => {
    const data = req.body;
    if (
      !data ||
      !["name", "phone", "email", "category", "quantity", "design"].every(
        (k) => typeof data[k] === "string" && data[k].trim(),
      ) ||
      !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(data.email) ||
      !/^\+?[0-9 ]{7,20}$/.test(data.phone) ||
      !/^\d+$/.test(data.quantity) ||
      Number(data.quantity) < 1
    )
      return res.sendStatus(400);
    const file = req.file;
    if (
      file &&
      !["image/png", "image/jpeg", "image/webp"].includes(file.mimetype)
    )
      return res.sendStatus(415);
    const result = await transport.sendMail({
      from: MAIL_FROM,
      to: recipient,
      replyTo: { address: data.email, name: "" },
      subject: "Custom My Gold website enquiry",
      text: [
        "name",
        "email",
        "phone",
        "category",
        "design",
        "quantity",
        "occasion",
        "details",
        "message",
      ]
        .map((k) => k + " — " + (data[k] || ""))
        .join("\n"),
      attachments: file
        ? [
            {
              filename: "reference." + file.mimetype.split("/")[1],
              content: file.buffer,
            },
          ]
        : [],
    });
    res.json({ sent: result.accepted.length > 0 });
  },
);
app.use((err, req, res, next) =>
  res
    .status(err instanceof multer.MulterError ? 400 : 502)
    .json({ sent: false }),
);
app.use(express.static("dist"));
export default app;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  app.listen(PORT, () => console.log("http://localhost:" + PORT));
}
