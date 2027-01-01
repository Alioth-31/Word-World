# Recorded English pronunciations

The recordings are independently licensed. The [index](index.json) gives the original filename, contributor and license for each clip. In the app, open 关于词库与数据 → 开源许可与数据署名 → 真人发音与录音署名 and enter a word.

## Sources and reuse

- [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:English_pronunciation) hosts the original recordings, including those recorded by [Lingua Libre contributors](https://commons.wikimedia.org/wiki/Category:Lingua_Libre_pronunciation-eng). For a numeric ID, append it to `https://commons.wikimedia.org/?curid=` to open the individual file page.
- The SWAC copies of Dvortygirl’s U.S. recordings are from [eng-wcp-us](https://www.yojik.eu/audiocollections/detailled/eng-wcp-us/). Collection © 2006–2007 Dvortygirl, SWAC packaging © 2007 Nicolas Vion, [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/). The index also identifies each original Commons recording and its license.
- [Far from](https://www.yojik.eu/audiocollections/detailled/eng-balm-emmanuel/ogg/eng-4112cca6.ogg) is from the Shtooka collection eng-balm-emmanuel by Emmanuel Revah and Nicolas Vion, © 2009 Emmanuel Revah, [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/).

Each clip keeps its original license or public-domain status. Edits include silence trimming, level adjustment, mono conversion and encoding as Ogg Opus. Share-alike material remains under the corresponding share-alike license. Each waveform summarizes the relative amplitude of its clip. Recording credits cover only the supplied audio.

## Data layout

Each letter file chains complete Ogg streams in index order. Each `clips` row contains the normalized term, reading, source ID, zero-based credit index, original filename, byte count, duration in milliseconds and 48 base-36 amplitude samples. Each `sources` row identifies the contributor, license key and collection. `licenses` maps license keys to their terms. The [context map](contexts.json) pairs exam occurrences with readings. When adding a reading, preserve existing roles and place the default reading first.

The build splits the streams into individual files for local playback. A phrase uses a recording of that entire phrase. System reading is a separately labelled option for text without a matching recording.
