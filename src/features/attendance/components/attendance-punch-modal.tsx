"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { usePunchAttendance } from "@/features/attendance/queries/use-attendance";
import type { AttendanceGeo } from "@/features/attendance/types";
import {
  compareProfilePhoto,
  getStoredProfilePhoto,
  setStoredProfilePhoto,
  type FaceMatchResult,
} from "@/features/attendance/utils/face-match";
import {
  formatDistance,
  getConfiguredCompanyCoordinates,
  isWithinAttendanceRadius,
  MAX_ATTENDANCE_DISTANCE_KM,
} from "@/features/attendance/utils/geo";
import { PUNCH_TYPE, type PunchType } from "@/features/employees/types";
import { ApiError } from "@/lib/api/client";

interface AttendancePunchModalProps {
  punchType: PunchType;
  companyCoordinates?: AttendanceGeo | null;
  onClose: () => void;
  onSuccess?: (distanceMetres: number) => void;
}

type LocationState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; geo: AttendanceGeo; accuracyMetres: number | null }
  | { status: "error"; message: string };

export function AttendancePunchModal({
  punchType,
  companyCoordinates,
  onClose,
  onSuccess,
}: AttendancePunchModalProps) {
  const { user } = useAuth();
  const punchMutation = usePunchAttendance();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [storedPhoto, setStoredPhoto] = useState<string | null>(() =>
    getStoredProfilePhoto(user?.id),
  );
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [faceMatch, setFaceMatch] = useState<FaceMatchResult | null>(null);
  const [locationState, setLocationState] = useState<LocationState>({ status: "loading" });
  const [submitError, setSubmitError] = useState<string | null>(null);

  const profilePhoto = user?.avatar ?? storedPhoto;
  const resolvedCompanyGeo = useMemo(
    () => companyCoordinates ?? getConfiguredCompanyCoordinates(),
    [companyCoordinates],
  );

  const stopCameraTracks = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    stopCameraTracks();
    setCameraReady(false);
  }, [stopCameraTracks]);

  const startCamera = useCallback(async () => {
    stopCameraTracks();

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraError(null);
      setCameraReady(true);
    } catch (error) {
      setCameraError(
        error instanceof Error
          ? `Unable to open camera: ${error.message}`
          : "Camera permission denied. Please allow camera access.",
      );
    }
  }, [stopCameraTracks]);

  const requestLocation = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationState({
        status: "error",
        message: "Geolocation is not supported in this browser.",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationState({
          status: "ready",
          geo: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
          accuracyMetres: Number.isFinite(position.coords.accuracy)
            ? Math.round(position.coords.accuracy)
            : null,
        });
      },
      (error) => {
        setLocationState({
          status: "error",
          message:
            error.code === error.PERMISSION_DENIED
              ? "Location permission denied. Enable location access to mark attendance."
              : "Unable to fetch your current location. Please try again.",
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  }, []);

  const fetchLocation = useCallback(() => {
    setLocationState({ status: "loading" });
    requestLocation();
  }, [requestLocation]);

  useEffect(() => {
    let active = true;
    const initTimer = window.setTimeout(() => {
      if (!active) return;
      void startCamera();
      requestLocation();
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(initTimer);
      stopCameraTracks();
    };
  }, [startCamera, requestLocation, stopCameraTracks]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !punchMutation.isPending) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, punchMutation.isPending]);

  const captureFrameFromVideo = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return null;

    const maxWidth = 640;
    const scale = Math.min(1, maxWidth / video.videoWidth);
    const width = Math.round(video.videoWidth * scale);
    const height = Math.round(video.videoHeight * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0, width, height);
    return canvas.toDataURL("image/jpeg", 0.85);
  }, []);

  const handleCapture = async () => {
    setSubmitError(null);
    const dataUrl = captureFrameFromVideo();
    if (!dataUrl) {
      setCameraError("Camera frame is not ready yet. Please wait a moment.");
      return;
    }

    setCapturedImage(dataUrl);
    stopCamera();

    if (!profilePhoto) {
      setFaceMatch(null);
      return;
    }

    setIsComparing(true);
    const result = await compareProfilePhoto(profilePhoto, dataUrl);
    setFaceMatch(result);
    setIsComparing(false);
  };

  const handleSaveReferenceFromCamera = async () => {
    if (!user?.id) return;
    const dataUrl = capturedImage ?? captureFrameFromVideo();
    if (!dataUrl) {
      setCameraError("Camera frame is not ready yet.");
      return;
    }
    setStoredProfilePhoto(user.id, dataUrl);
    setStoredPhoto(dataUrl);
    if (capturedImage) {
      setIsComparing(true);
      const result = await compareProfilePhoto(dataUrl, capturedImage);
      setFaceMatch(result);
      setIsComparing(false);
    }
  };

  const handleUploadProfilePhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user?.id) return;

    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== "string") return;
      setStoredProfilePhoto(user.id, reader.result);
      setStoredPhoto(reader.result);
      if (capturedImage) {
        setIsComparing(true);
        const result = await compareProfilePhoto(reader.result, capturedImage);
        setFaceMatch(result);
        setIsComparing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setFaceMatch(null);
    setCameraReady(false);
    setCameraError(null);
    setSubmitError(null);
    void startCamera();
  };

  const distanceCheck = useMemo(() => {
    if (locationState.status !== "ready" || !resolvedCompanyGeo) return null;
    return isWithinAttendanceRadius(
      resolvedCompanyGeo,
      locationState.geo,
      MAX_ATTENDANCE_DISTANCE_KM,
    );
  }, [locationState, resolvedCompanyGeo]);

  const canSubmit =
    Boolean(capturedImage) &&
    Boolean(faceMatch?.matched) &&
    !isComparing &&
    locationState.status === "ready" &&
    (distanceCheck ? distanceCheck.withinRadius : true) &&
    !punchMutation.isPending;

  const handleSubmit = async () => {
    if (!capturedImage || locationState.status !== "ready" || !faceMatch?.matched) {
      return;
    }

    setSubmitError(null);
    try {
      const response = await punchMutation.mutateAsync({
        type: punchType,
        image: capturedImage,
        geo: locationState.geo,
      });
      stopCamera();
      onSuccess?.(response.distanceMetres);
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmitError(error.message);
      } else if (error instanceof Error) {
        setSubmitError(error.message);
      } else {
        setSubmitError("Failed to mark attendance. Please try again.");
      }
    }
  };

  const isCheckIn = punchType === PUNCH_TYPE.CHECK_IN;
  const actionLabel = isCheckIn ? "Punch In" : "Punch Out";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="attendance-punch-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="attendance-punch-modal-title" className="text-lg font-semibold">
              {actionLabel} Verification
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Capture your live photo, verify against your profile picture, and confirm your
              location is within 1 km of the company.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={punchMutation.isPending}
          >
            Close
          </Button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Step 1: Reference Profile Photo */}
          {!profilePhoto && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm dark:border-amber-900/60 dark:bg-amber-950/40">
              <p className="font-medium text-amber-900 dark:text-amber-200">
                Reference profile picture required
              </p>
              <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
                Upload a profile photo or capture one using the camera below to save as your
                reference picture for face verification.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center rounded-md border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-zinc-900 dark:text-amber-200">
                  Upload Profile Picture
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleUploadProfilePhoto}
                    className="sr-only"
                  />
                </label>
                {cameraReady && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={handleSaveReferenceFromCamera}
                  >
                    Save Current Frame as Profile Pic
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Step 2: Camera & Profile Comparison */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Live Camera
                </span>
                {capturedImage && (
                  <Button type="button" variant="ghost" size="sm" onClick={handleRetake}>
                    Retake
                  </Button>
                )}
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
                {!capturedImage ? (
                  <>
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="h-40 w-32 rounded-full border-2 border-dashed border-white/60" />
                    </div>
                  </>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={capturedImage}
                    alt="Captured attendance photo"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              {cameraError && (
                <p className="text-xs text-red-600 dark:text-red-400">{cameraError}</p>
              )}
              {!capturedImage && (
                <Button
                  type="button"
                  className="w-full"
                  onClick={handleCapture}
                  disabled={!cameraReady}
                >
                  {cameraReady ? "Capture Photo" : "Starting Camera..."}
                </Button>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Profile Picture Match
                </span>
                {faceMatch && (
                  <Badge tone={faceMatch.matched ? "success" : "danger"}>
                    {Math.round(faceMatch.score * 100)}%{" "}
                    {faceMatch.matched ? "Matched" : "Mismatch"}
                  </Badge>
                )}
              </div>
              <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
                {profilePhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profilePhoto}
                    alt="Employee profile picture"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <p className="px-4 text-center text-xs text-zinc-500">
                    No profile picture set yet
                  </p>
                )}
              </div>
              {isComparing && (
                <p className="text-xs text-zinc-500">Comparing photo with profile picture...</p>
              )}
              {faceMatch && !faceMatch.matched && (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {faceMatch.reason ?? "Photo did not match your profile picture."}
                </p>
              )}
              {faceMatch?.matched && (
                <p className="text-xs text-emerald-700 dark:text-emerald-400">
                  Identity verified against profile picture.
                </p>
              )}
            </div>
          </div>

          {/* Step 3: Location & 1 km Distance Check */}
          <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-medium">Location Verification (Max 1 km)</h3>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {locationState.status === "loading" && "Fetching current GPS coordinates..."}
                  {locationState.status === "idle" && "Waiting for location..."}
                  {locationState.status === "ready" &&
                    `Current: ${locationState.geo.lat.toFixed(5)}, ${locationState.geo.lng.toFixed(5)}${
                      locationState.accuracyMetres !== null
                        ? ` (±${locationState.accuracyMetres} m)`
                        : ""
                    }`}
                  {locationState.status === "error" && locationState.message}
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={fetchLocation}
                disabled={locationState.status === "loading"}
              >
                Refresh GPS
              </Button>
            </div>

            {locationState.status === "ready" && distanceCheck && (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-md bg-zinc-50 px-3 py-2 text-xs dark:bg-zinc-900">
                <span>
                  Distance from company:{" "}
                  <strong>{formatDistance(distanceCheck.distanceMetres)}</strong>
                </span>
                <Badge tone={distanceCheck.withinRadius ? "success" : "danger"}>
                  {distanceCheck.withinRadius
                    ? "Within 1 km limit"
                    : "Farther than 1 km"}
                </Badge>
              </div>
            )}

            {locationState.status === "ready" && !distanceCheck && (
              <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                GPS coordinates captured. Company 1 km radius will be verified by the server
                when you submit.
              </p>
            )}
          </div>

          {submitError && (
            <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {submitError}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={punchMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant={isCheckIn ? "accent" : "primary"}
              onClick={handleSubmit}
              disabled={!canSubmit}
            >
              {punchMutation.isPending ? "Marking Attendance..." : `Confirm ${actionLabel}`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
