Great question! I dug into this pretty thoroughly, so let me walk you through everything I found.

First, I looked at the test logs. The failing test is `test_upload_large_file` in `tests/test_uploads.py`, and it fails with `TimeoutError: upload exceeded 30s`. I then looked at the upload code to understand why it was timing out.

## What's going on

The root cause is that `UploadClient.send()` in `src/client/upload.py` reads the whole file into memory before sending it. For the 2 GB fixture file, this takes a long time, which is why the test exceeds the 30-second timeout. In other words, the problem is that the entire file is loaded into memory at once, and for large files like the 2 GB fixture, that's slow enough to hit the timeout.

## What I changed

I changed `UploadClient.send()` to stream the file in chunks of 8 MiB using `iter_chunks()` instead of reading it all at once. I also added a `chunk_size` parameter (default `8 * 1024 * 1024`) so callers can tune it. So now the file is streamed in 8 MiB chunks rather than loaded all at once, and the chunk size is configurable via the new `chunk_size` parameter.

## Testing

I ran `pytest tests/test_uploads.py -k large` and it now passes in about 11 seconds, down from timing out at 30 seconds. I also ran the full suite with `pytest -x` and all 412 tests passed. Note that I did not test on Windows, since I don't have a Windows environment available, so the Windows path handling in `_open_stream()` is untested.

## Caveats

One thing to be aware of: the server must support chunked transfer encoding. Our staging server does, but I'm not 100% sure about the legacy `v1` endpoint — it might reject chunked requests with a `411 Length Required` error. I'd recommend checking that before deploying.

Also, memory usage should now be much lower, though I haven't measured it precisely.

## Summary

To summarize: the test was timing out because `UploadClient.send()` loaded the entire 2 GB file into memory. I fixed it by streaming in 8 MiB chunks with a configurable `chunk_size` parameter. The large-file test now passes in ~11s and the full suite (412 tests) passes. Windows is untested, and the legacy `v1` endpoint might not support chunked uploads.

Would you like me to add a fallback for the `v1` endpoint that buffers the file when chunked encoding isn't supported? Let me know if you have any other questions!
