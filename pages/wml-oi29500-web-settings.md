---
id: "wml/oi29500-web-settings"
title: "WordprocessingML web page settings: MS-OI29500 notes for Word behaviour"
format: "Office Open XML WordprocessingML"
elements: ["w:allowPNG","w:applyBreakingRules","w:blockQuote","w:bodyDiv","w:color","w:div","w:doNotLeaveBackslashAlone","w:doNotOrganizeInFolder","w:encoding","w:frameLayout","w:frameset","w:left","w:longDesc","w:name","w:optimizeForBrowser","w:pixelsPerInch","w:sourceFileName","w:sz","w:targetScreenSz","w:title"]
facts: ["wml.oi29500WebSettings.allowPngOffStillWritesPng","wml.oi29500WebSettings.blockQuoteYieldsToBodyDiv","wml.oi29500WebSettings.leftFrameAttributeRightBottomOnly","wml.oi29500WebSettings.splitterColorIgnoresThemeColor","wml.oi29500WebSettings.divIdRejectsZero","wml.oi29500WebSettings.doNotOrganizeIgnoredWithoutLongNames","wml.oi29500WebSettings.encodingRoundtripExceptions","wml.oi29500WebSettings.encodingValueMaxLength","wml.oi29500WebSettings.frameLayoutOmittedMeansNone","wml.oi29500WebSettings.emptyFramesetActsAsOneFrame","wml.oi29500WebSettings.longDescIgnored","wml.oi29500WebSettings.frameNameMaxLength","wml.oi29500WebSettings.optimizeForBrowserFixedIe6","wml.oi29500WebSettings.optimizeForBrowserTargetIgnored","wml.oi29500WebSettings.pixelsPerInchRange","wml.oi29500WebSettings.frameSizeValueForms","wml.oi29500WebSettings.frameSizeOmittedDefaults","wml.oi29500WebSettings.targetScreenSizeIgnored","wml.oi29500WebSettings.framesetTitleDroppedOnRoundtrip","wml.oi29500WebSettings.legacyBreakingRulesPolarityInverted","wml.oi29500WebSettings.breakingRulesAutoEnabledForComplexScripts","wml.oi29500WebSettings.backslashYenNeedsJapaneseSupport"]
tests: []
written_from: "spec sections read directly by the writer; prose rewritten in original wording and checked with the similarity gate"
---

# WordprocessingML web page settings

**What a viewer does with it:** read the HTML-export settings Word stores in a document (frames, div data, encoding, browser target, sizing), and apply the narrower rules Word actually uses rather than the wider ones in the standard.

## Page and div data

`allowPNG` set to off does not stop Word from writing PNG files when it saves as a web page. A `div` that sits directly under `divs` takes its body data from `bodyDiv`; `blockQuote` is discarded in that case. The `left` border's frame attribute only reaches the right and bottom edges. A `div` id of 0 is not accepted.

`doNotOrganizeInFolder` has no effect while long file names are suppressed. The `longDesc` element is ignored altogether.

## Encoding, names, and sizes

`encoding` is dropped on round trip when it names the default encoding or an encoding Word does not support. Its `val` is capped at 255 characters, and so is a frame `name`. `pixelsPerInch` accepts only 0 through 1023.

Frame and nested frameset `sz` values must take one of three forms: an integer from 1 to 32767 followed by an asterisk, an integer from 1 to 500 followed by a percent sign, or an integer that, divided by `pixelsPerInch`, falls between 0 and 22. When `sz` is missing, a frame is treated as `1*` and a nested frameset as a relative size of 1. `frameLayout` that is missing means `none`.

An empty `frameset`, whether nested or root, behaves as one default frame.

## Target browser and dropped content

Word always targets Internet Explorer 6 for `optimizeForBrowser` and ignores that element's `target` attribute. `targetScreenSz` has no effect. A `title` placed inside a frameset is lost on round trip.

The frameset splitter colour is computed from `themeShade` and `themeTint`, not from a theme colour name.

## Breaking rules and backslash display

For the legacy Ethiopic and Amharic break rules, Word permits breaks after the listed characters only when `applyBreakingRules` is on, which reverses the standard's wording. Word may also switch that setting on, even when it is written as off, once editing is enabled for a right-to-left or complex-script language.

`doNotLeaveBackslashAlone` converts backslashes to yen signs only when Japanese language support is installed.

## Viewer checklist

- Keep PNG output on export even when `allowPNG` is off.
- For a `div` under `divs`, prefer `bodyDiv` over `blockQuote`; reject `div` id 0.
- Parse `sz` in only the three accepted forms; default a missing frame size to `1*` and a missing nested size to relative 1.
- Treat missing `frameLayout` as `none`; render an empty frameset as one frame.
- Use Internet Explorer 6 as the `optimizeForBrowser` target and ignore its `target` attribute.
- Cap `encoding` and frame `name` values at 255 characters and `pixelsPerInch` at 1023.
- Apply the legacy breaking rules only when `applyBreakingRules` is on, and expect Word to re-enable it for complex-script editing.
- Convert backslashes to yen signs only when Japanese support is present.
