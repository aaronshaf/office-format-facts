module iwork_iwa

/**
 * iWork '13 `.iwa` archive structure (clean-room, structural model only).
 *
 *  - An IwaPackage (a .pages / .numbers / .key bundle) owns IwaStreams, one per `.iwa` file.
 *  - An IwaStream holds Archives; an Archive is identified by an ArchiveId that must be
 *    unique within its package. The root archive carries RootId (Document.iwa).
 *  - An Archive holds Messages; a Message may carry a TspRef naming a target ArchiveId,
 *    which must resolve to an Archive of the same package.
 *  - The Archive parent relation (drawable hierarchy) is acyclic.
 *
 * Facts: facts/iwork-container-iwa-framing.json, facts/iwork-pages-tswp-document.json,
 *        facts/iwork-numbers-tst-tables.json
 */

sig ArchiveId {}
one sig RootId extends ArchiveId {}

sig IwaPackage {
  streams: set IwaStream
}

sig IwaStream {
  archives: some Archive
}

sig Archive {
  id: one ArchiveId,
  parent: lone Archive
}

sig Message {
  owner: one Archive
}

sig TspRef {
  src: one Message,
  targetId: one ArchiveId
}

/* ---- Structural multiplicities (always enforced) ---- */

fact StreamStructure {
  all a: Archive | one a.~archives
  all s: IwaStream | one s.~streams
}

/* ---- Package-level validity (checked as predicates, so corpus fixtures can violate them) ---- */

fun PkgArchives[p: IwaPackage]: set Archive {
  p.streams.archives
}

pred UniqueArchiveIds {
  all p: IwaPackage | all disj a, b: PkgArchives[p] | a.id != b.id
}

pred RootPresent {
  all p: IwaPackage | RootId in PkgArchives[p].id
}

pred TspRefsResolve {
  all r: TspRef | some p: IwaPackage |
    r.src.owner in PkgArchives[p] and r.targetId in PkgArchives[p].id
}

pred AcyclicParents {
  no a: Archive | a in a.^parent
}

pred ValidIwork {
  UniqueArchiveIds
  RootPresent
  TspRefsResolve
  AcyclicParents
}

/* ---- Assertions (UNSAT expected) ---- */

assert NoDuplicateArchiveIds {
  ValidIwork implies all p: IwaPackage | all disj a, b: PkgArchives[p] | a.id != b.id
}
check NoDuplicateArchiveIds for 5

assert RootArchivePresent {
  ValidIwork implies all p: IwaPackage | RootId in PkgArchives[p].id
}
check RootArchivePresent for 5

assert TspRefsResolveInPackage {
  ValidIwork implies all r: TspRef | some p: IwaPackage |
    r.src.owner in PkgArchives[p] and r.targetId in PkgArchives[p].id
}
check TspRefsResolveInPackage for 5

assert ArchiveParentsAcyclic {
  ValidIwork implies no a: Archive | a in a.^parent
}
check ArchiveParentsAcyclic for 5

/* ---- Satisfiable scenarios (SAT expected) ---- */

/** A well-formed package: a root archive, a parent chain, and a message with a resolving TspRef. */
pred hasWellFormedIworkPackage {
  ValidIwork
  some IwaPackage
  some TspRef
  some a: Archive | some a.parent
}
run hasWellFormedIworkPackage for 5

/* ---- Negative corpus (SAT expected) ---- */

/** Corpus fixture: a TspRef names an ArchiveId that no archive in its own package carries. */
pred corpus_iworkDanglingArchiveRef {
  UniqueArchiveIds
  RootPresent
  AcyclicParents
  some r: TspRef | all p: IwaPackage |
    r.src.owner in PkgArchives[p] implies not (r.targetId in PkgArchives[p].id)
  not TspRefsResolve
}
run corpus_iworkDanglingArchiveRef for 5
