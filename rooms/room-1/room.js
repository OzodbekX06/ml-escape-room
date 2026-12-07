registerRoom({
  slot: "room-1",
  status: "ready",
  title: "The Hidden Blank",
  topic: "Types and blanks: a number stored as text",
  lesson: "M3C1",
  author: "Ozodbek Dalaboyev",
  code: "COERCE8",
  fact: "A numeric-looking text column can hide space-only blanks that isnull() misses; pd.to_numeric(..., errors=\"coerce\") turns them into missing values (NaN) rather than zero and keeps all rows.",
  factSource: "M1-M5 Revision Student Notes, S03-S04 (Lab 1: Inspect a column) & M1-M5_Revision_Colab.ipynb C01-C02 (M3C1)",
  factChecked: true
});
