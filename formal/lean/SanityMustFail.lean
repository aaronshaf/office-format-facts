import OfficeFormatFacts.Mapping

namespace SanityMustFail

open OfficeFormatFacts.Mapping

-- Deliberately wrong claim: both style chains bold => bold. Must NOT compile.
example : toggle (some true) (some true) = true := by decide

end SanityMustFail