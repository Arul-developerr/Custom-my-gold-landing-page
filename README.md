# Custom My Gold
One scene measured in viewport pixels at the focus plane. Forest velvet with a diagonal key and deep shadows alternates with ivory. A long lens carries the portrait from the right-hand procession to the left, where relief coins exchange depth and separate to expose two bevelled ingots. Serif headlines sit opposite the object, above simple sans controls. On phones the stage sits above the copy. Native scrolling drives reversible poses, while manual inspection adds local tilt.

Run npm ci, npm run build and npm start. Development uses npm run dev. React Bits BlurText from DavidHDev/react-bits is used for captions (see REACT-BITS-LICENSE.md). Run node textures.mjs to re-extract texture maps. Original reference crops and generated supplemental concepts are in assets.

## Enquiry delivery

Set SMTP_HOST, SMTP_PORT (587 by default), SMTP_USER, SMTP_PASS, MAIL_FROM and ENQUIRY_TO in the server environment before npm start. Use TLS and keep these values out of the client. Delivery is disabled without configuration. The production server handles /api/enquiry. Vite alone serves the UI. The success message requires SMTP acceptance. Configure rate limits and upload screening at your hosting gateway before public launch.

## Assets and checks

The transparent artwork in assets/gold-emblem.png is used in the header, favicon and coin reverse. Ganesha, family, baby and anniversary designs are generated visual concepts for review. Preview text on the reverse accepts up to three comma-separated lines. Product faces use illustrated texture and bump maps on metallic geometry. No external video reference was supplied.

With the local production server running on 4173 and delivery disabled, node qa/test.mjs checks the enquiry failure path, controls and nine screen widths in Chrome. The test uses placeholder form data. node qa/record.mjs requires FFmpeg and records a stepped scroll walkthrough with one-second holds. It is not a frame-rate benchmark.


