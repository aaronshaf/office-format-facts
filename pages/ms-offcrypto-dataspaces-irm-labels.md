---
id: "ms-offcrypto/dataspaces-irm-labels"
title: "MS-OFFCRYPTO Data Spaces, Information Rights Management, Signatures, and Sensitivity Labels"
format: "ooxml"
elements: ["0x06DataSpaces","Version","DataSpaceMap","DataSpaceMapEntry","DataSpaceInfo","DataSpaceDefinition","TransformInfo","TransformInfoHeader","EncryptionTransformInfo","IRMDSTransformInfo","ExtensibilityHeader","EndUserLicenseHeader","EncryptedPackage","0x09DRMContent","0x09DRMViewerContent","_xmlsignatures","SignedInfo","SignatureInfoV1","SignatureProperties","LabelInfo","labelList","label","extLst","ext","EncryptedSIHash","EncryptedDSIHash","EncryptedPropertyStreamInfo"]
facts: ["offcrypto.ds.architectureStorageTree","offcrypto.ds.stringEncodings","offcrypto.ds.dataSpaceMap","offcrypto.ds.dataSpaceDefinition","offcrypto.ds.transformInfoHeaderAndEncryptionInfo","offcrypto.ds.irmLayout","offcrypto.ds.irmdsTransformInfo","offcrypto.ds.protectedAndViewerStreams","offcrypto.ds.endUserEntitlementStream","offcrypto.ds.xmldsigStructures","offcrypto.ds.labelInfoLocations","offcrypto.ds.labelInfoSchema","offcrypto.ds.dataStorePromotion","offcrypto.ds.encryptedPropertyStreams","offcrypto.ds.securityConsiderations"]
tests: []
written_from: "facts only (no spec text in writer context)"
---

# MS-OFFCRYPTO Data Spaces, Information Rights Management, Signatures, and Sensitivity Labels

**What a viewer does with it:** open the OLE Compound File, read the `0x06DataSpaces` tree (version, map, definitions, transforms) before touching any protected content, decode the binary string prefixes correctly, follow the rights data space when one is present (rights grant, entitlement chain, protected or viewer content), verify XML signatures against their manifest, and surface sensitivity labels from the location the file actually uses.

## The `0x06DataSpaces` Tree

- **Container:** an OLE Compound File. The escape `0x06` in a name stands for that one control byte.
- **Version:** a stream with a length-prefixed feature identifier of `Microsoft.Container.DataSpaces`, then reader, updater, and writer versions that are each 1.0.
- **DataSpaceMap:** a header length, an entry count, and one or more entries. Each entry lists the reference path from the outermost storage to the target stream, followed by the name of the data-space definition that applies. Each protected object may be referenced by exactly one definition.
- **DataSpaceInfo:** one stream per definition, named after the entry that uses it. A definition holds a count and a list of transform references, stored in reverse order of application, so a reader undoes transforms by following the list from first to last.
- **TransformInfo:** one child storage per transform. Each holds a `0x06Primary` stream that begins with a `TransformInfoHeader` (length, type `0x00000001`, a GUID-form ID, a readable name, and three versions). Trailing structures may follow the header.
- **EncryptionTransformInfo:** a UTF-8 name such as AES 128, a block size of 16, a zero cipher mode (except for extensible modules), and a reserved word of 4. Agile encryption leaves the name empty, and the EncryptionInfo stream overrides any algorithm it names.

## String Encodings and Byte Order

- All integers are little-endian.
- Names containing `0x01`, `0x05`, `0x06`, or `0x09` are literal text stand-ins for the control bytes, not literal characters.
- OLE paths use backslashes; a leading backslash means the root storage, and backslashes are never part of a name.
- `UNICODE-LP-P4` has a 4-byte byte length, UTF-16LE data without a terminator, and two zero padding bytes when needed to reach a multiple of four.
- `UTF-8-LP-P4` has a 4-byte byte length, UTF-8 data without a terminator, and zero padding to a multiple of four. A length of zero is a null string; the length value 4 is documented as an empty string, and both occupy exactly four bytes.

## Information Rights Management

- **Binary documents:** the map has `0x09DRMDataSpace` referencing the content stream `0x09DRMContent`, and optionally `0x09LZXDRMDataSpace` referencing the viewer stream `0x09DRMViewerContent`. The DRM transform storage `0x09DRMTransform` holds an `IRMDSTransformInfo`; the optional `0x09LZXTransform` holds a compression transform named Microsoft.Metadata.CompressionTransform. Applications that understand rights data write a placeholder document into the ordinary content location so readers without rights support still open something.
- **ECMA-376 documents:** the map entry `DRMEncryptedDataSpace` references `EncryptedPackage`, and the transform storage `DRMEncryptedTransform` holds an `IRMDSTransformInfo`.
- **IRMDSTransformInfo:** a transform header (type `0x00000001`), an `ExtensibilityHeader` with length 4, and a UTF-8 string with a signed XrML rights grant. The grant may carry application name and id pairs in its authenticated data.
- **Protected content:** `EncryptedPackage` (ECMA-376) or `0x09DRMContent` (binary) holds an 8-byte plaintext length and encrypted contents. The cipher is AES-128 in ECB mode with a 16-byte block and an all-zero IV, keyed by the content key that the entitlement wraps for the user.
- **Viewer content:** `0x09DRMViewerContent`, when present, is an MHTML rendering with an 8-byte compressed length. Decrypt as above, then decompress with LZX.
- **End-user entitlement stream:** the name is `EUL-` followed by a base-32 GUID. It holds an `EndUserLicenseHeader` (a 4-byte length and an `ID_String` whose base64 form carries the `LicenseID`, a `Windows:` or `Passport:` prefix plus an address), then a UTF-8 XML `certificatechain` whose certificates are base64-encoded XrML. The chain must contain a grant whose enabling bits carry the content key wrapped to the user's public key. The specification's sections 3.5.1 and 3.5.2 contain worked examples of the header and the chain.

## XML Digital Signatures

- Binary documents may carry XML signatures in the `_xmlsignatures` storage. The `SignedInfo` has two references, `#idPackageObject` and `#idOfficeObject`.
- `idPackageObject` is a manifest covering every stream and storage except the `0x06DataSpaces` storage, `_xmlsignatures`, and one excluded storage whose name begins with `0x05`. It carries a time-stamp `SignatureProperty`.
- `idOfficeObject` holds a `SignatureInfoV1` in the digsig namespace. Its children include application and display details (version, colour depth, resolution, monitors), the optional OfficeVersion with a signing version after a slash, `SetupID` (a GUID that cross-references the signature line in the document), `SignatureComments`, the signature image and text, provider details as a bitmask, provider identifier and URL, signature type, and delegate fields.
- XAdES extensions are optional; if present, `SigningTime` and `SignaturePolicyIdentifier` are required. `SignatureInfoV2` supplies address lines for `SignatureProductionPlace`.
- Streams and storages outside the manifest can change without invalidating the signature, so a viewer must not present them as signed.

## Sensitivity Labels

- **Location:** a `LabelInfo` stream inside the `TransformInfo` storage when IRM is applied, the publishing record is present, and a qualifying label exists; otherwise the Sensitivity Label Information part of the OPC package (described in the OOXML implementation notes, MS-OI29500). If both exist, the encrypted OPC copy is ignored when the TransformInfo copy is valid.
- **Reading:** if the label policy opts in to the stream, read it first and fall back to custom document properties only for tenants without a label element. If the policy is known and does not opt in, use custom properties only. If unknown, infer opt-in from whether the stream carries metadata for that tenant.
- **Writing:** write the stream when the policy opts in or the metadata came from there; otherwise write custom properties. Tenant data already in custom properties is preserved as-is.
- **Schema:** the namespace is `schemas.microsoft.com/office/2020/mipLabelMetadata`. The root is `labelList`, with `label` children and an optional `extLst` of `ext` elements keyed by a `uri` attribute. Each label has `id`, `enabled`, `method` (`Standard` or `Privileged`, empty when removed), `siteId` (one label per tenant), optional `contentBits`, and `removed`. A removed label stays in the file as an element with `removed="1"` so older readers do not restore it from custom properties. Unknown `ext` content must be preserved on write. Section 3.12 shows a complete example.

## Data-Store Promotions and Property Hashes

- `IsRedundantDataStorePromotion` (root storage): the `MsoDataStore` substreams are fully represented in the encrypted streams; a reader may discard them, and a writer that edits them must remove this storage.
- `IsModifiedDataStorePromotion` (root storage): the substreams supersede the Custom XML Data Storage content in the encrypted streams; a writer that makes such a change creates it.
- Neither storage may be created when the substreams are not fully represented, and a writer must not create both. With neither present, a reader should keep the rights structures for interoperability.
- `EncryptedSIHash` and `EncryptedDSIHash` are root streams that appear only on encrypted files, each holding one `EncryptedPropertyStreamInfo`. The structure's first byte must be `0xAB`, its version byte must be `0x00` for this layout (other versions are ignored), its checksum is a little-endian CRC32 of the target property stream, and reserved bytes are ignored when the version is 0.

## Security Considerations and Viewer Checklist

- The Data Spaces structure has no extra security section of its own; trust comes from the transforms it names.
- Rights-protected content should be handled on a best-effort basis: honor usage restrictions where the reader can, and leave enforcement to the rights protocol.
- For IRM CBC content, the IV is a 128-bit buffer whose first four bytes hold the little-endian byte offset of the block start (not its number), with the remaining twelve bytes zero, encrypted with AES in ECB mode.
- Check the Version stream, the DataSpaceMap, and the transform storages before decrypting, and reject unknown transforms or definitions.
- Verify signatures against the manifest, and do not present excluded parts as signed.
- Parse labels by attribute rather than by position, and never let a `LabelInfo` entry silently overwrite custom-property metadata for the same tenant.
