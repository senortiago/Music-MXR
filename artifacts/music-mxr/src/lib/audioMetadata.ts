export interface ParsedAudioMetadata {
  title?: string;
  artist?: string;
  album?: string;
  year?: string;
  genre?: string;
  trackNumber?: string;
  bpm?: number;
  filename: string;
}

const ID3_GENRES = [
  "Blues", "Classic Rock", "Country", "Dance", "Disco", "Funk", "Grunge", "Hip-Hop",
  "Jazz", "Metal", "New Age", "Oldies", "Other", "Pop", "R&B", "Rap", "Reggae", "Rock",
  "Techno", "Industrial", "Alternative", "Ska", "Death Metal", "Pranks", "Soundtrack",
  "Euro-Techno", "Ambient", "Trip-Hop", "Vocal", "Jazz+Funk", "Fusion", "Trance",
  "Classical", "Instrumental", "Acid", "House", "Game", "Sound Clip", "Gospel", "Noise",
  "AlternRock", "Bass", "Soul", "Punk", "Space", "Meditative", "Instrumental Pop",
  "Instrumental Rock", "Ethnic", "Gothic", "Darkwave", "Techno-Industrial", "Electronic",
  "Pop-Folk", "Eurodance", "Dream", "Southern Rock", "Comedy", "Cult", "Gangsta", "Top 40",
  "Christian Rap", "Pop/Funk", "Jungle", "Native American", "Cabaret", "New Wave",
  "Psychadelic", "Rave", "Showtunes", "Trailer", "Lo-Fi", "Tribal", "Acid Punk", "Acid Jazz",
  "Polka", "Retro", "Musical", "Rock & Roll", "Hard Rock", "Folk", "Folk-Rock", "National Folk",
  "Swing", "Fast Fusion", "Bebob", "Latin", "Revival", "Celtic", "Bluegrass", "Avantgarde",
  "Gothic Rock", "Progressive Rock", "Psychedelic Rock", "Symphonic Rock", "Slow Rock",
  "Big Band", "Chorus", "Easy Listening", "Acoustic", "Humour", "Speech", "Chanson", "Opera",
  "Chamber Music", "Sonata", "Symphony", "Booty Bass", "Primus", "Porn Groove", "Satire",
  "Slow Jam", "Club", "Tango", "Samba", "Folklore", "Ballad", "Power Ballad", "Rhythmic Soul",
  "Freestyle", "Duet", "Punk Rock", "Drum Solo", "A capella", "Euro-House", "Dance Hall"
];

function cleanString(str?: string): string | undefined {
  if (!str) return undefined;
  const cleaned = str.replace(/\0/g, "").trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

function parseGenre(raw?: string): string | undefined {
  const clean = cleanString(raw);
  if (!clean) return undefined;

  // Match (17) or (17)Rock
  const match = clean.match(/^\((\d+)\)(.*)$/);
  if (match) {
    const idx = parseInt(match[1], 10);
    const textAfter = match[2]?.trim();
    if (textAfter) return textAfter;
    if (idx >= 0 && idx < ID3_GENRES.length) return ID3_GENRES[idx];
  }

  // Pure numeric index
  if (/^\d+$/.test(clean)) {
    const idx = parseInt(clean, 10);
    if (idx >= 0 && idx < ID3_GENRES.length) return ID3_GENRES[idx];
  }

  return clean;
}

function decodeText(bytes: Uint8Array, encoding: number): string {
  try {
    if (encoding === 0) {
      // ISO-8859-1
      let s = "";
      for (let i = 0; i < bytes.length; i++) {
        if (bytes[i] === 0) break;
        s += String.fromCharCode(bytes[i]);
      }
      return s;
    } else if (encoding === 1 || encoding === 2) {
      // UTF-16
      const decoder = new TextDecoder("utf-16");
      return decoder.decode(bytes).replace(/\0/g, "");
    } else if (encoding === 3) {
      // UTF-8
      const decoder = new TextDecoder("utf-8");
      return decoder.decode(bytes).replace(/\0/g, "");
    }
  } catch {}
  return "";
}

function parseId3v2(buffer: ArrayBuffer): Partial<ParsedAudioMetadata> | null {
  if (buffer.byteLength < 10) return null;
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // Check 'ID3' magic
  if (bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) {
    return null;
  }

  const version = bytes[3]; // 2 = ID3v2.2, 3 = ID3v2.3, 4 = ID3v2.4
  const tagSize = ((bytes[6] & 0x7f) << 21) |
                  ((bytes[7] & 0x7f) << 14) |
                  ((bytes[8] & 0x7f) << 7) |
                  (bytes[9] & 0x7f);

  const meta: Partial<ParsedAudioMetadata> = {};
  let offset = 10;
  const maxOffset = Math.min(buffer.byteLength, 10 + tagSize);

  if (version === 3 || version === 4) {
    while (offset + 10 < maxOffset) {
      // Frame ID (4 chars)
      const frameId = String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]);
      if (frameId.charCodeAt(0) === 0 || !/^[A-Z0-9]{4}$/.test(frameId)) break;

      let frameSize = 0;
      if (version === 4) {
        frameSize = ((bytes[offset + 4] & 0x7f) << 21) |
                    ((bytes[offset + 5] & 0x7f) << 14) |
                    ((bytes[offset + 6] & 0x7f) << 7) |
                    (bytes[offset + 7] & 0x7f);
      } else {
        frameSize = view.getUint32(offset + 4);
      }

      if (frameSize <= 0 || offset + 10 + frameSize > buffer.byteLength) break;

      const enc = bytes[offset + 10];
      const payload = bytes.subarray(offset + 11, offset + 10 + frameSize);
      const textVal = decodeText(payload, enc).trim();

      if (textVal) {
        switch (frameId) {
          case "TIT2":
            meta.title = cleanString(textVal);
            break;
          case "TPE1":
          case "TPE2":
            if (!meta.artist || frameId === "TPE1") {
              meta.artist = cleanString(textVal);
            }
            break;
          case "TALB":
            meta.album = cleanString(textVal);
            break;
          case "TYER":
          case "TDRC":
            if (!meta.year) {
              const yrMatch = textVal.match(/\b(19\d{2}|20\d{2})\b/);
              meta.year = yrMatch ? yrMatch[1] : cleanString(textVal.slice(0, 4));
            }
            break;
          case "TCON":
            meta.genre = parseGenre(textVal);
            break;
          case "TBPM": {
            const parsedBpm = parseFloat(textVal);
            if (!isNaN(parsedBpm) && parsedBpm > 0) {
              meta.bpm = Math.round(parsedBpm);
            }
            break;
          }
          case "TRCK": {
            const num = textVal.split("/")[0].trim().replace(/^0+/, "") || textVal.split("/")[0].trim();
            meta.trackNumber = cleanString(num);
            break;
          }
        }
      }

      offset += 10 + frameSize;
    }
  } else if (version === 2) {
    while (offset + 6 < maxOffset) {
      const frameId = String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2]);
      if (frameId.charCodeAt(0) === 0 || !/^[A-Z0-9]{3}$/.test(frameId)) break;

      const frameSize = (bytes[offset + 3] << 16) | (bytes[offset + 4] << 8) | bytes[offset + 5];
      if (frameSize <= 0 || offset + 6 + frameSize > buffer.byteLength) break;

      const enc = bytes[offset + 6];
      const payload = bytes.subarray(offset + 7, offset + 6 + frameSize);
      const textVal = decodeText(payload, enc).trim();

      if (textVal) {
        switch (frameId) {
          case "TT2":
            meta.title = cleanString(textVal);
            break;
          case "TP1":
          case "TP2":
            if (!meta.artist || frameId === "TP1") {
              meta.artist = cleanString(textVal);
            }
            break;
          case "TAL":
            meta.album = cleanString(textVal);
            break;
          case "TYE":
            meta.year = cleanString(textVal.slice(0, 4));
            break;
          case "TCO":
            meta.genre = parseGenre(textVal);
            break;
          case "TBP": {
            const parsedBpm = parseFloat(textVal);
            if (!isNaN(parsedBpm) && parsedBpm > 0) {
              meta.bpm = Math.round(parsedBpm);
            }
            break;
          }
          case "TRK": {
            const num = textVal.split("/")[0].trim().replace(/^0+/, "") || textVal.split("/")[0].trim();
            meta.trackNumber = cleanString(num);
            break;
          }
        }
      }

      offset += 6 + frameSize;
    }
  }

  return meta;
}

function parseId3v1(buffer: ArrayBuffer): Partial<ParsedAudioMetadata> | null {
  if (buffer.byteLength < 128) return null;
  const bytes = new Uint8Array(buffer, buffer.byteLength - 128, 128);

  // Check 'TAG' magic
  if (bytes[0] !== 0x54 || bytes[1] !== 0x41 || bytes[2] !== 0x47) {
    return null;
  }

  const readStr = (start: number, len: number) => {
    let s = "";
    for (let i = 0; i < len; i++) {
      const b = bytes[start + i];
      if (b === 0) break;
      s += String.fromCharCode(b);
    }
    return cleanString(s);
  };

  const title = readStr(3, 30);
  const artist = readStr(33, 30);
  const album = readStr(63, 30);
  const year = readStr(93, 4);

  let trackNumber: string | undefined;
  if (bytes[125] === 0 && bytes[126] !== 0) {
    trackNumber = String(bytes[126]);
  }

  const genreIdx = bytes[127];
  const genre = genreIdx < ID3_GENRES.length ? ID3_GENRES[genreIdx] : undefined;

  return { title, artist, album, year, trackNumber, genre };
}

export function parseFilename(filename: string): { trackNumber?: string; artist?: string; title?: string } {
  // Strip extension
  const rawName = filename.replace(/\.[^/.]+$/, "").trim();

  // Pattern 1: "01. Artist - Title" or "01 - Artist - Title"
  const p1 = rawName.match(/^(\d+)[\s.-]+(.+?)\s*[-–—]\s*(.+)$/);
  if (p1) {
    return {
      trackNumber: p1[1].replace(/^0+/, "") || p1[1],
      artist: cleanString(p1[2]),
      title: cleanString(p1[3]),
    };
  }

  // Pattern 2: "Artist - Title"
  const p2 = rawName.match(/^(.+?)\s*[-–—]\s*(.+)$/);
  if (p2) {
    return {
      artist: cleanString(p2[1]),
      title: cleanString(p2[2]),
    };
  }

  // Pattern 3: "01. Title" or "01 Title"
  const p3 = rawName.match(/^(\d+)[\s.-]+(.+)$/);
  if (p3) {
    return {
      trackNumber: p3[1].replace(/^0+/, "") || p3[1],
      title: cleanString(p3[2]),
    };
  }

  return { title: cleanString(rawName) };
}

export async function extractAudioMetadata(file: File): Promise<ParsedAudioMetadata> {
  const result: ParsedAudioMetadata = {
    filename: file.name,
  };

  try {
    // 1. Read first 256KB for ID3v2 header and tags
    const headerSlice = await file.slice(0, Math.min(262144, file.size)).arrayBuffer();
    const id3v2 = parseId3v2(headerSlice);
    if (id3v2) {
      Object.assign(result, id3v2);
    }
  } catch {}

  try {
    // 2. Read last 128 bytes for ID3v1 tags if ID3v2 was missing fields
    if (!result.title || !result.artist || !result.album || !result.year || !result.genre) {
      if (file.size >= 128) {
        const tailSlice = await file.slice(file.size - 128).arrayBuffer();
        const id3v1 = parseId3v1(tailSlice);
        if (id3v1) {
          result.title = result.title || id3v1.title;
          result.artist = result.artist || id3v1.artist;
          result.album = result.album || id3v1.album;
          result.year = result.year || id3v1.year;
          result.genre = result.genre || id3v1.genre;
          result.trackNumber = result.trackNumber || id3v1.trackNumber;
        }
      }
    }
  } catch {}

  // 3. Fallback to filename parsing for any missing title/artist/trackNumber
  const fileParsed = parseFilename(file.name);
  if (!result.title) result.title = fileParsed.title;
  if (!result.artist) result.artist = fileParsed.artist;
  if (!result.trackNumber) result.trackNumber = fileParsed.trackNumber;

  return result;
}

/**
 * Formats the primary track line on the deck according to specifications:
 * - If track #, contributing artists, and title exist: "#. Contributing artists - Title"
 * - If contributing artists and title exist: "Contributing artists - Title"
 * - When no these data are available: filename
 */
export function formatDeckDisplay(track?: {
  title?: string;
  artist?: string;
  trackNumber?: string;
  filename?: string;
} | null): string {
  if (!track) return "No Track Loaded";

  const rawTitle = cleanString(track.title);
  const rawArtist = cleanString(track.artist);
  const trackNum = cleanString(track.trackNumber)?.replace(/^0+/, "") || cleanString(track.trackNumber);
  const filename = cleanString(track.filename);

  const hasArtist = rawArtist && rawArtist !== "—" && rawArtist !== "Local File";
  const hasTitle = rawTitle && rawTitle !== "No Track Loaded";

  if (trackNum && hasArtist && hasTitle) {
    return `${trackNum}. ${rawArtist} - ${rawTitle}`;
  }

  if (hasArtist && hasTitle) {
    return `${rawArtist} - ${rawTitle}`;
  }

  if (hasTitle) {
    return trackNum ? `${trackNum}. ${rawTitle}` : rawTitle;
  }

  // When no such data is available, show filename
  return filename || "No Track Loaded";
}
