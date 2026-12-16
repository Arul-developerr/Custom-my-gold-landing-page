# Custom My Gold
One scene measured in viewport pixels at the focus plane. Forest velvet with a diagonal key and deep shadows alternates with ivory. A long lens carries the portrait from the right-hand procession to the left, where relief coins exchange depth and separate to expose two bevelled ingots. Serif headlines sit opposite the object, above simple sans controls. On phones the stage sits above the copy. Native scrolling drives reversible poses, while manual inspection adds local tilt.

Run npm ci, npm run build and npm start. Development uses npm run dev. React Bits BlurText from DavidHDev/react-bits is used for captions (see REACT-BITS-LICENSE.md). Run node textures.mjs to re-extract texture maps. Original reference crops and generated supplemental concepts are in assets.

## Enquiry delivery

All enquiries go to custommygold@gmail.com. The server defaults to sending from that Gmail account. Set SMTP_PASS to its Google app password in the server environment or the ignored project .env file, then restart npm start. Use Node 22 or newer. To send from another mailbox, set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS and MAIL_FROM. Replies go to the visitor. The server requires TLS and only confirms submission after SMTP acceptance. Vite development proxies the enquiry endpoint to the running Node server on port 4173. Static hosting alone cannot run the mail endpoint.

## Assets and checks

The transparent artwork in assets/gold-emblem.png is used in the header, favicon and coin reverse. Ganesha, family, baby and anniversary designs are generated visual concepts for review. Preview text on the reverse accepts up to three comma-separated lines. Product faces use illustrated texture and bump maps on metallic geometry. No external video reference was supplied.

With the local production server running on 4173 and delivery disabled, node qa/test.mjs checks the enquiry failure path, controls and nine screen widths in Chrome. The test uses placeholder form data. node qa/record.mjs requires FFmpeg and records a stepped scroll walkthrough with one-second holds. It is not a frame-rate benchmark.


