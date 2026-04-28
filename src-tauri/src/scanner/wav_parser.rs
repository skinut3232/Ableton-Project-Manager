use std::fs::File;
use std::io::{BufReader, Read, Seek, SeekFrom};
use std::path::Path;

/// Number of peak buckets to compute per WAV. Library mini-waveforms are
/// rendered with ~40 bars; 200 buckets gives good fidelity if we ever want
/// to render a longer waveform without recomputing.
const PEAK_BUCKETS: usize = 200;

/// Parse WAV file to get duration in seconds.
/// Properly iterates RIFF chunks - does NOT assume data chunk is at fixed offset.
pub fn parse_wav_duration(path: &Path) -> Result<f64, String> {
    let mut file = File::open(path).map_err(|e| format!("Failed to open WAV: {}", e))?;

    // Read RIFF header (12 bytes)
    let mut riff_header = [0u8; 12];
    file.read_exact(&mut riff_header).map_err(|e| format!("Failed to read RIFF header: {}", e))?;

    // Verify RIFF + WAVE signature
    if &riff_header[0..4] != b"RIFF" || &riff_header[8..12] != b"WAVE" {
        return Err("Not a valid WAV file".to_string());
    }

    let mut sample_rate: u32 = 0;
    let mut channels: u16 = 0;
    let mut bits_per_sample: u16 = 0;
    let mut data_size: u32 = 0;
    let mut found_fmt = false;
    let mut found_data = false;

    // Iterate through chunks
    loop {
        let mut chunk_header = [0u8; 8];
        match file.read_exact(&mut chunk_header) {
            Ok(_) => {}
            Err(_) => break, // End of file
        }

        let chunk_id = &chunk_header[0..4];
        let chunk_size = u32::from_le_bytes([chunk_header[4], chunk_header[5], chunk_header[6], chunk_header[7]]);

        if chunk_id == b"fmt " {
            let mut fmt_data = vec![0u8; chunk_size as usize];
            file.read_exact(&mut fmt_data).map_err(|e| format!("Failed to read fmt chunk: {}", e))?;

            if fmt_data.len() >= 16 {
                channels = u16::from_le_bytes([fmt_data[2], fmt_data[3]]);
                sample_rate = u32::from_le_bytes([fmt_data[4], fmt_data[5], fmt_data[6], fmt_data[7]]);
                bits_per_sample = u16::from_le_bytes([fmt_data[14], fmt_data[15]]);
                found_fmt = true;
            }
        } else if chunk_id == b"data" {
            data_size = chunk_size;
            found_data = true;
            break; // We have what we need
        } else {
            // Skip unknown chunk
            let skip = if chunk_size % 2 == 1 { chunk_size + 1 } else { chunk_size };
            file.seek(SeekFrom::Current(skip as i64))
                .map_err(|e| format!("Failed to skip chunk: {}", e))?;
        }
    }

    if !found_fmt || !found_data {
        return Err("WAV file missing fmt or data chunk".to_string());
    }

    if sample_rate == 0 || channels == 0 || bits_per_sample == 0 {
        return Err("Invalid WAV format parameters".to_string());
    }

    let bytes_per_sample = bits_per_sample as u32 / 8;
    let bytes_per_second = sample_rate * channels as u32 * bytes_per_sample;

    if bytes_per_second == 0 {
        return Err("Invalid WAV byte rate".to_string());
    }

    let duration = data_size as f64 / bytes_per_second as f64;
    Ok(duration)
}

/// Compute mono peak summary for a WAV. Returns `PEAK_BUCKETS` floats in
/// 0.0..=1.0, where each value is the maximum absolute amplitude in that
/// time slice (channels folded to mono by averaging).
///
/// Supports 16-bit PCM, 24-bit PCM, and 32-bit IEEE float (formats 1 and 3).
/// Returns Err for any WAV we don't understand — caller stores NULL and
/// the frontend skips rendering for that bounce.
pub fn parse_wav_peaks(path: &Path) -> Result<Vec<f32>, String> {
    let file = File::open(path).map_err(|e| format!("Failed to open WAV: {}", e))?;
    let mut reader = BufReader::new(file);

    let mut riff_header = [0u8; 12];
    reader
        .read_exact(&mut riff_header)
        .map_err(|e| format!("Failed to read RIFF header: {}", e))?;
    if &riff_header[0..4] != b"RIFF" || &riff_header[8..12] != b"WAVE" {
        return Err("Not a valid WAV file".to_string());
    }

    let mut audio_format: u16 = 0;
    let mut channels: u16 = 0;
    let mut bits_per_sample: u16 = 0;
    let mut data_offset: u64 = 0;
    let mut data_size: u32 = 0;
    let mut found_fmt = false;
    let mut found_data = false;

    loop {
        let mut chunk_header = [0u8; 8];
        if reader.read_exact(&mut chunk_header).is_err() {
            break;
        }
        let chunk_id = &chunk_header[0..4];
        let chunk_size = u32::from_le_bytes([
            chunk_header[4], chunk_header[5], chunk_header[6], chunk_header[7],
        ]);

        if chunk_id == b"fmt " {
            let mut fmt_data = vec![0u8; chunk_size as usize];
            reader
                .read_exact(&mut fmt_data)
                .map_err(|e| format!("Failed to read fmt chunk: {}", e))?;
            if fmt_data.len() >= 16 {
                audio_format = u16::from_le_bytes([fmt_data[0], fmt_data[1]]);
                channels = u16::from_le_bytes([fmt_data[2], fmt_data[3]]);
                bits_per_sample = u16::from_le_bytes([fmt_data[14], fmt_data[15]]);
                found_fmt = true;
            }
        } else if chunk_id == b"data" {
            data_offset = reader
                .stream_position()
                .map_err(|e| format!("Failed to read position: {}", e))?;
            data_size = chunk_size;
            found_data = true;
            break;
        } else {
            // Skip unknown chunk (chunks are padded to even length)
            let skip = if chunk_size % 2 == 1 { chunk_size + 1 } else { chunk_size };
            reader
                .seek(SeekFrom::Current(skip as i64))
                .map_err(|e| format!("Failed to skip chunk: {}", e))?;
        }
    }

    if !found_fmt || !found_data {
        return Err("WAV file missing fmt or data chunk".to_string());
    }
    if channels == 0 || bits_per_sample == 0 {
        return Err("Invalid WAV format parameters".to_string());
    }

    let bytes_per_sample = (bits_per_sample as u32 / 8) as u64;
    let frame_size = bytes_per_sample * channels as u64;
    if frame_size == 0 {
        return Err("Invalid WAV frame size".to_string());
    }
    let total_frames = data_size as u64 / frame_size;
    if total_frames == 0 {
        return Ok(vec![0.0; PEAK_BUCKETS]);
    }

    // Build the bucketing plan and stream samples.
    reader
        .seek(SeekFrom::Start(data_offset))
        .map_err(|e| format!("Failed to seek to data: {}", e))?;

    let mut peaks = vec![0.0f32; PEAK_BUCKETS];
    let buf_size: usize = 64 * 1024;
    let mut buf = vec![0u8; buf_size];
    let mut frame_index: u64 = 0;
    let mut consumed: u64 = 0;
    let total_bytes = data_size as u64;

    while consumed < total_bytes {
        let want = (total_bytes - consumed).min(buf_size as u64) as usize;
        // Round down to a whole number of frames so we never split a frame across reads.
        let want = (want / frame_size as usize) * frame_size as usize;
        if want == 0 {
            break;
        }
        reader
            .read_exact(&mut buf[..want])
            .map_err(|e| format!("Failed to read PCM data: {}", e))?;
        consumed += want as u64;

        let frames_in_chunk = want as u64 / frame_size;
        for f in 0..frames_in_chunk {
            let base = (f * frame_size) as usize;
            let amp = sample_to_f32(&buf[base..base + frame_size as usize], audio_format, bits_per_sample, channels);
            // Map this frame to a bucket.
            let bucket = ((frame_index as u128 * PEAK_BUCKETS as u128) / total_frames as u128) as usize;
            let bucket = bucket.min(PEAK_BUCKETS - 1);
            let abs = amp.abs();
            if abs > peaks[bucket] {
                peaks[bucket] = abs;
            }
            frame_index += 1;
        }
    }

    Ok(peaks)
}

/// Read one frame's worth of channels and fold to mono (mean amplitude).
/// Returns a value in roughly -1.0..=1.0.
fn sample_to_f32(frame: &[u8], audio_format: u16, bits_per_sample: u16, channels: u16) -> f32 {
    let bytes_per_sample = (bits_per_sample / 8) as usize;
    let mut sum = 0.0f64;
    for c in 0..channels as usize {
        let off = c * bytes_per_sample;
        let v = match (audio_format, bits_per_sample) {
            // PCM 16-bit signed little-endian
            (1, 16) => {
                let s = i16::from_le_bytes([frame[off], frame[off + 1]]);
                s as f64 / i16::MAX as f64
            }
            // PCM 24-bit signed little-endian (sign-extend the top byte)
            (1, 24) => {
                let s = i32::from_le_bytes([
                    0,
                    frame[off],
                    frame[off + 1],
                    frame[off + 2],
                ]) >> 8;
                s as f64 / 0x7F_FFFF as f64
            }
            // PCM 32-bit signed
            (1, 32) => {
                let s = i32::from_le_bytes([
                    frame[off], frame[off + 1], frame[off + 2], frame[off + 3],
                ]);
                s as f64 / i32::MAX as f64
            }
            // IEEE float 32-bit
            (3, 32) => {
                let s = f32::from_le_bytes([
                    frame[off], frame[off + 1], frame[off + 2], frame[off + 3],
                ]);
                s as f64
            }
            _ => 0.0,
        };
        sum += v;
    }
    (sum / channels as f64) as f32
}
