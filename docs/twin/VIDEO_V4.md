# Offline video-to-pose and spatial recall v4

## Direct footage processing (experimental)
Use an isolated local Python environment with PyAV and MediaPipe Tasks installed. Obtain a compatible pose-landmarker .task model from its official provider, review its model card/license and retain it locally. No weights or videos are included or downloaded by this repository. The Python dependency versions are not yet qualified or locked.

```sh
python -m pip install av mediapipe
python scripts/twin/video_to_pose.py --video /private/clip.mp4 --model /private/pose_landmarker.task --output /private/clip-pose.json --session-id board-session-1 --start-ms 0 --duration-ms 10000 --rate 10
```

The output is compatible with /twin/replay. A companion .qc.json contains source/model SHA-256, package versions, sampling settings, counts and the suggested video offset. Keep both outside the public repository. The converter processes a selected window up to 300 seconds and 20 Hz, uses decoded presentation timestamps rather than an assumed constant frame rate, rejects missing/nonmonotonic timestamps, and emits missing observations when no pose or multiple poses are returned. One detected pose does not establish identity. Review the source video and select clips with one visible subject; identity switching remains possible. Video rotation metadata, camera-motion compensation, global trajectories, and device-specific validation remain unresolved. Hip-relative model coordinates are not calibrated anatomical measurements. The browser video timeline may differ from first-decoded-frame PTS; verify the offset manually.

## Replay quality
Report per-joint availability, usable frame count, left/right knee-angle availability and largest adjacent timestamp gap. These are coverage counts, not model accuracy, confidence or time-weighted coverage. Do not hide missing joints or compute angles from missing data.

## Spatial recall
A seeded self-paced 4x4 pattern task with 12 trials, three each at loads 2–5. Study and recall are separate UI phases. Exact recalls, mean hits and random fixed-size selection expectation (load squared / 16) are reported by load. Local JSON export includes protocol and responses. Exposure is user-controlled and no reaction times, cognitive capacity or clinical interpretation are claimed. Load order is fixed and may confound learning/fatigue; future research protocol should counterbalance, control exposure and measure retention.

## Gates
Python sampling tests use synthetic timestamp fixtures, not model inference. Actual model/decoder execution requires local dependencies and a real authorized video. Existing CI now includes the sampling test, spatial unit tests, pose coverage test and a browser spatial-task interaction. No latest-head CI or hardware evidence is claimed. EEG remains deferred.
