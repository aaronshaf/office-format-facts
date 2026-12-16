---
id: "pdf/pades-crypto-3d-richmedia"
title: "PDF PAdES signatures, shadow-attack defense, 3D artwork, and RichMedia"
format: "pdf"
elements: ["ByteRange","Contents","DocMDP","FieldMDP","Lock","DSS","VRI","DocTimeStamp","ETSI.RFC3161","ETSI.CAdES.detached","AP","3D","U3D","PRC","3DV","3DViews","C2W","3DA","RichMedia","Screen","Rendition"]
facts: ["pdf.pades3d.byteRangeFullRevisionCoverage","pdf.pades3d.incrementalShadowAttackVectors","pdf.pades3d.docMdpPermissionLevels","pdf.pades3d.fieldMdpLockActions","pdf.pades3d.dssAndVriSha1Key","pdf.pades3d.docTimeStampSubFilter","pdf.pades3d.cadesDetachedSubFilter","pdf.pades3d.signatureAppearanceLayers","pdf.pades3d.threeDAnnotationAndStreams","pdf.pades3d.threeDViewsAndProjection","pdf.pades3d.threeDActivationLifecycle","pdf.pades3d.richMediaPdf20Annotation","pdf.pades3d.legacyScreenAndRenditions","pdf.pades3d.viewerChecklist"]
tests: ["corpus/pdf/d09-forms-security.pdf", "corpus/pdf/d15-multimedia-portfolios-profiles.pdf", "corpus/pdf/alloy-pdf-trailing-byterange.pdf"]
written_from: "facts only (no spec text in writer context)"
---

# PDF PAdES signatures, shadow-attack defense, 3D artwork, and RichMedia

**What a viewer does with it:** enforce strict `/ByteRange` revision framing, diff post-signature incremental updates against `/DocMDP` and `/FieldMDP` rules to block shadow attacks, validate PAdES/CAdES signatures and `/DSS` `/VRI` revocation data without trusting `/AP` validity badges, and render `/AP /N` 2D poster fallbacks when `/3D`, `/RichMedia`, or `/Screen` playback is unavailable.

## Signature framing, shadow attacks, and MDP permissions

- **Full revision `/ByteRange` coverage**: `/ByteRange [off0 len0 off1 len1]` must begin at `off0 = 0`, exclude only the `/Contents <hex>` string (including angle brackets), and end at the signed revision's exact `%%EOF` (`off1 + len1 == revisionEnd`). Uncovered trailing bytes within the same revision invalidate trust.
- **Shadow attack vectors**: an attacker can append an incremental update after a valid `/ByteRange` that overrides `/Pages`, `/Contents`, `/Resources`, or annotations via new xref entries while keeping the signed digest intact. Validators must inspect object-level diffs across all post-signature revisions.
- **`/DocMDP` permission levels**: certifying signatures set `/TransformMethod /DocMDP` `/P` to `1` (no changes allowed), `2` (form fill-in, page template instantiation, and signing allowed), or `3` (level 2 plus annotation creation, modification, or deletion).
- **`/FieldMDP` & `/Lock`**: `/TransformMethod /FieldMDP` uses `/Action` (`All`, `Include`, or `Exclude`) with `/Fields`—and signature fields may carry `/Lock`—to restrict which AcroForm fields can change after signing.

## PAdES profiles, `/DSS` `/VRI`, and appearance trust

- **PAdES CAdES & timestamps**: `/SubFilter /ETSI.CAdES.detached` carries CMS `SignedData` with the `ESSCertIDv2` signing-certificate attribute over `/ByteRange`. `/Type /DocTimeStamp` with `/SubFilter /ETSI.RFC3161` embeds an RFC 3161 `TimeStampToken` to prove long-term existence (PAdES-LTA) without asserting signer identity.
- **`/DSS` and `/VRI` keying**: `/Catalog /DSS` stores `/Certs`, `/OCSPs`, `/CRLs`, and `/VRI`. Each `/VRI` entry is keyed by the **uppercase hexadecimal SHA-1 digest** of the raw DER-encoded bytes decoded from `/Contents` (excluding angle brackets and zero padding).
- **Signature appearance layers**: legacy four-layer appearances (`n0` background, deprecated `n1` validity icon, `n2` signer text/logo, `n3`/`n4` state) are superseded in PDF 2.0 by strict UI separation: viewers must display cryptographic trust solely in viewer chrome and never trust green checkmarks baked into `/AP`.

## 3D artwork (`/3D`) and multimedia (`/RichMedia`, `/Screen`)

- **3D annotations & streams**: `/Subtype /3D` references a `/Type /3D` stream using `/Subtype /U3D` (ECMA-363) or `/Subtype /PRC` (ISO 14739-1, PDF 2.0), paired with an `/AP /N` 2D poster fallback.
- **3D views & projection**: `/3DV` (default view) and `/3DViews` (`/Type /3DView`) define `/C2W` (12-number 3×4 camera-to-world matrix), `/CO` (center of orbit), `/P` projection (`/Subtype /O` orthographic or `/Subtype /P` perspective with `/FOV`), `/LS` lighting scheme, and `/RM` render mode.
- **3D activation lifecycle**: `/3DA` specifies activation `/A` (`PO` page open, `PV` page visible, `XA` explicit click), deactivation `/D` (`PC`, `PI`, `XD`), and initial state `/AIS` (`I` instantiated vs `L` live).
- **`/RichMedia` & legacy `/Screen`**: PDF 2.0 `/Subtype /RichMedia` replaces `/Screen` and legacy extensions using `/RichMediaSettings` and `/RichMediaContent` (`/Assets` name tree, `/Configurations`, `/Instances`) with `/AP /N` poster fallback; legacy `/Subtype /Screen` triggers `/A /Rendition` (`/R` `/MR` Media Rendition referencing a `/Filespec` clip plus `/MH`/`/BE` constraints).

## Viewer checklist

- Verify `/ByteRange` starts at `0`, brackets only `/Contents <hex>`, and ends cleanly at the signed revision's `%%EOF`.
- Diff every post-signature incremental update against `/DocMDP /P` and `/FieldMDP` / `/Lock` constraints to catch shadow attacks.
- Key `/Catalog /DSS /VRI` lookups by the uppercase hex SHA-1 of raw DER `/Contents` bytes and distinguish `/DocTimeStamp` from signer signatures.
- Never trust validity checkmarks embedded in `/AP`; render trust indicators exclusively in viewer chrome.
- Display `/AP /N` 2D poster streams for `/3D`, `/RichMedia`, and `/Screen` annotations when 3D or media playback is unavailable.
