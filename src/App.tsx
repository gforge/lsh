import { useEffect, useMemo, useState } from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  LinearProgress,
  Stack,
  TextField,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import QrCodeIcon from "@mui/icons-material/QrCode";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import DownloadIcon from "@mui/icons-material/Download";
import { toDataURL } from "qrcode";
import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from "lz-string";

import type {
  CaseModel,
  DecryptedOutcomes,
  EncryptedPayload,
  ParticipantState,
  Payload,
} from "./types";
import { IntroCard } from "./components/IntroCard";
import { AdminCaseCard } from "./components/AdminCaseCard";
import { ParticipantCaseCard } from "./components/ParticipantCaseCard";

const STORAGE_KEY = "lsh-participant-state";
const ADMIN_STORAGE_KEY = "lsh-admin-state";

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

const base64ToArrayBuffer = (base64: string): ArrayBuffer => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
};

const randomBytes = (length: number) => {
  const arr = new Uint8Array(length);
  window.crypto.getRandomValues(arr);
  return arr;
};

const deriveKey = async (secret: string, salt: Uint8Array) => {
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt.buffer as ArrayBuffer,
      iterations: 200000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
};

const encryptData = async (
  data: unknown,
  passphrase: string,
): Promise<EncryptedPayload> => {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = await deriveKey(passphrase, salt);
  const payload = textEncoder.encode(JSON.stringify(data));
  const encrypted = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv.buffer },
    key,
    payload,
  );
  return {
    ciphertext: arrayBufferToBase64(encrypted),
    iv: arrayBufferToBase64(iv.buffer),
    salt: arrayBufferToBase64(salt.buffer),
  };
};

const decryptData = async (
  encrypted: EncryptedPayload,
  passphrase: string,
): Promise<unknown> => {
  const salt = new Uint8Array(base64ToArrayBuffer(encrypted.salt));
  const iv = new Uint8Array(base64ToArrayBuffer(encrypted.iv));
  const key = await deriveKey(passphrase, salt);
  const decrypted = await window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    base64ToArrayBuffer(encrypted.ciphertext),
  );
  return JSON.parse(textDecoder.decode(decrypted));
};

const createThemeCustom = () =>
  createTheme({
    palette: {
      mode: "dark",
      primary: { main: "#3fa34d", contrastText: "#08200d" },
      secondary: { main: "#f2c94c", contrastText: "#3e2b00" },
      background: { default: "#0f2f1f", paper: "#112e1f" },
      text: { primary: "#e6f9e9", secondary: "#aac8a4" },
    },
    typography: {
      fontFamily: "Inter, Roboto, Helvetica, Arial, sans-serif",
      button: { textTransform: "none", fontWeight: 700 },
    },
  });

const defaultCase = (caseNumber = 1): CaseModel => ({
  id: crypto.randomUUID(),
  caseNumber,
  name: `Fall ${caseNumber}`,
  preopAvailable: true,
  postopAvailable: true,
  outcome: true,
});

const stripOutcomes = (cases: CaseModel[]) =>
  cases.map((c) => ({
    id: c.id,
    caseNumber: c.caseNumber,
    name: c.name,
    preopAvailable: c.preopAvailable,
    postopAvailable: c.postopAvailable,
  }));

const computeScore = (guess: number, actual: number) => {
  const simple = Math.abs(guess - actual * 100);
  const p = guess / 100;
  const y = actual;
  const brier = Math.pow(p - y, 2);
  const status: "success" | "warning" | "error" =
    simple <= 10 ? "success" : simple <= 25 ? "warning" : "error";
  return { simple, brier, status };
};

function App() {
  const theme = useMemo(() => createThemeCustom(), []);
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("sm"));

  const [isAdmin, setIsAdmin] = useState(() => {
    const hasAdminFlag = window.location.search.includes("admin");
    const hasPayloadHash = window.location.hash.slice(1).length > 0;
    return hasAdminFlag && !hasPayloadHash;
  });

  // Admin states
  const [cases, setCases] = useState<CaseModel[]>([defaultCase(1)]);
  const [importJson, setImportJson] = useState("");
  const [adminPassphrase, setAdminPassphrase] = useState("secretpass");
  const [adminSessionTitle, setAdminSessionTitle] = useState("");
  const [payloadHash, setPayloadHash] = useState("");
  const [payloadUrl, setPayloadUrl] = useState("");
  const [qrData, setQrData] = useState("");
  const [adminMessage, setAdminMessage] = useState("");

  // App state start screen
  const [hasStarted, setHasStarted] = useState(false);

  // Participant states
  const [payload, setPayload] = useState<Payload | null>(null);
  const [participant, setParticipant] = useState<ParticipantState>({
    entries: {},
  });
  const [unlockCode, setUnlockCode] = useState("");

  const introImageSrc = `${import.meta.env.BASE_URL}intro_image.png`;
  const [unlockError, setUnlockError] = useState("");
  const [outcomes, setOutcomes] = useState<DecryptedOutcomes | null>(null);
  const isUnlocked = outcomes !== null;

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    try {
      let payloadString = decompressFromEncodedURIComponent(hash);
      if (!payloadString) {
        // backwards compatibility pre-compression
        payloadString = decodeURIComponent(atob(hash));
      }
      const decoded = JSON.parse(payloadString) as Payload;
      setPayload(decoded);
      setIsAdmin(false);
      const saved = window.localStorage.getItem(`${STORAGE_KEY}-${hash}`);
      if (saved) {
        setParticipant(JSON.parse(saved));
      }
    } catch {
      setPayload(null);
    }
  }, []);

  useEffect(() => {
    const savedAdmin = window.localStorage.getItem(ADMIN_STORAGE_KEY);
    if (!savedAdmin) return;

    try {
      const parsed = JSON.parse(savedAdmin) as {
        title?: string;
        cases?: CaseModel[];
        adminPassphrase?: string;
      };
      if (parsed.cases)
        setCases(
          parsed.cases.map((c: CaseModel) => ({
            ...c,
            preopAvailable: c.preopAvailable ?? true,
            postopAvailable: c.postopAvailable ?? true,
            outcome: c.outcome ?? true,
          })),
        );
      if (parsed.adminPassphrase) setAdminPassphrase(parsed.adminPassphrase);
      if (parsed.title) setAdminSessionTitle(parsed.title);
    } catch {
      // ignore parse failures
    }
  }, []);

  useEffect(() => {
    const started = window.localStorage.getItem("lsh-has-started");
    if (started === "true") setHasStarted(true);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      "lsh-has-started",
      hasStarted ? "true" : "false",
    );
  }, [hasStarted]);

  useEffect(() => {
    if (!payload) return;
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    window.localStorage.setItem(
      `${STORAGE_KEY}-${hash}`,
      JSON.stringify(participant),
    );
  }, [participant, payload]);

  useEffect(() => {
    const adminState = {
      title: adminSessionTitle,
      cases,
      adminPassphrase,
    };
    window.localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(adminState));
  }, [adminSessionTitle, cases, adminPassphrase]);

  const totalFields = useMemo(() => {
    if (!payload) return 0;
    return payload.cases.reduce(
      (acc, c) =>
        acc + (c.preopAvailable ? 1 : 0) + (c.postopAvailable ? 1 : 0),
      0,
    );
  }, [payload]);

  const filledFields = useMemo(() => {
    if (!payload) return 0;
    return payload.cases.reduce((acc, c) => {
      const e = participant.entries[c.id] ?? {};
      const preopDone = c.preopAvailable
        ? typeof e.preopGuess === "number"
          ? 1
          : 0
        : 0;
      const postopDone = c.postopAvailable
        ? typeof e.postopGuess === "number"
          ? 1
          : 0
        : 0;
      return acc + preopDone + postopDone;
    }, 0);
  }, [payload, participant.entries]);

  const totalScore = useMemo(() => {
    if (!payload || !outcomes) return null;

    let simpleSum = 0;
    let brierSum = 0;
    let count = 0;

    payload.cases.forEach((c) => {
      const entry = participant.entries[c.id] ?? {};
      const current = outcomes[c.id];
      if (!current) return;
      const actual = current.outcome ? 1 : 0;

      if (c.preopAvailable && typeof entry.preopGuess === "number") {
        const s = computeScore(entry.preopGuess, actual);
        simpleSum += s.simple;
        brierSum += s.brier;
        count += 1;
      }

      if (c.postopAvailable && typeof entry.postopGuess === "number") {
        const s = computeScore(entry.postopGuess, actual);
        simpleSum += s.simple;
        brierSum += s.brier;
        count += 1;
      }
    });

    if (!count) return null;
    return {
      count,
      simple: simpleSum / count,
      brier: brierSum / count,
    };
  }, [payload, outcomes, participant.entries]);

  const generatePayload = async () => {
    const visibleCases = stripOutcomes(cases);
    const encrypted = await encryptData(
      cases.reduce((acc, c) => {
        acc[c.id] = { outcome: c.outcome };
        return acc;
      }, {} as DecryptedOutcomes),
      adminPassphrase,
    );

    const payloadObj: Payload = {
      title: adminSessionTitle,
      cases: visibleCases,
      encrypted,
    };
    const hash = compressToEncodedURIComponent(JSON.stringify(payloadObj));
    setPayloadHash(hash);
    setPayloadUrl(
      `${window.location.origin}${window.location.pathname}#${hash}`,
    );
    try {
      const qr = await toDataURL(
        `${window.location.origin}${window.location.pathname}#${hash}`,
      );
      setQrData(qr);
    } catch {
      setQrData("");
    }
    setAdminMessage("URL och QR genererade. Dela med deltagare.");
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importJson) as { cases: CaseModel[] };
      if (!Array.isArray(parsed.cases)) throw new Error("Invalid shape");
      setCases(
        parsed.cases.map((c) => ({
          ...c,
          preopAvailable: c.preopAvailable ?? true,
          postopAvailable: c.postopAvailable ?? true,
          outcome: c.outcome ?? true,
        })),
      );
      setAdminMessage("Import lyckades");
    } catch {
      setAdminMessage("Felaktig JSON vid import");
    }
  };

  const handleUnlock = async () => {
    if (!payload) return;
    if (!unlockCode) {
      setUnlockError("Ange upplåsningskod");
      return;
    }
    try {
      const dec = (await decryptData(
        payload.encrypted,
        unlockCode,
      )) as DecryptedOutcomes;
      setOutcomes(dec);
      setUnlockError("");
    } catch {
      setUnlockError("Upplåsningskod fel");
      setOutcomes(null);
    }
  };

  const resetParticipantProgress = () => {
    const hash = window.location.hash.slice(1);
    if (hash) {
      window.localStorage.removeItem(`${STORAGE_KEY}-${hash}`);
    }
    window.localStorage.removeItem("lsh-has-started");
    setParticipant({ entries: {} });
    setUnlockCode("");
    setUnlockError("");
    setOutcomes(null);
    setHasStarted(false);
  };

  const renderParticipant = () => {
    if (!payload) {
      return (
        <Card>
          <CardContent>
            <Typography variant="h6">Ingen session</Typography>
            <Typography>Öppna länk med data i hash.</Typography>
          </CardContent>
        </Card>
      );
    }

    return (
      <Box>
        <Stack spacing={2} sx={{ pb: 13 }}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" gap={1}>
                <Typography variant="h5">Deltagare</Typography>
                <Button
                  variant="outlined"
                  color="inherit"
                  size="small"
                  onClick={resetParticipantProgress}
                >
                  Återställ
                </Button>
              </Stack>
              {payload.title && (
                <Typography
                  variant="subtitle1"
                  sx={{ color: "#c4f2b0", mt: 1 }}
                >
                  {payload.title}
                </Typography>
              )}
            </CardContent>
          </Card>

          {payload.cases.map((c) => {
            const entry = participant.entries[c.id] ?? {};
            return (
              <ParticipantCaseCard
                key={c.id}
                caseItem={c}
                entry={entry}
                readOnly={isUnlocked}
                onChange={(newEntry) =>
                  setParticipant((p) => ({
                    ...p,
                    entries: {
                      ...p.entries,
                      [c.id]: newEntry,
                    },
                  }))
                }
              />
            );
          })}

          <Card>
            <CardContent>
              <Typography variant="h6">Upplåsning</Typography>
              <TextField
                fullWidth
                label="Låskod"
                value={unlockCode}
                onChange={(e) => setUnlockCode(e.target.value)}
                type="password"
              />
              <Button
                fullWidth
                variant="contained"
                sx={{ mt: 1 }}
                onClick={handleUnlock}
              >
                Lås upp
              </Button>
              {unlockError && (
                <Alert severity="error" sx={{ mt: 1 }}>
                  {unlockError}
                </Alert>
              )}
            </CardContent>
          </Card>

          {outcomes && (
            <Card>
              <CardContent>
                <Typography variant="h6">Resultat</Typography>
                {totalScore && (
                  <Typography sx={{ mt: 1 }}>
                    Alla gissningar ({totalScore.count}): Enkel{" "}
                    {totalScore.simple.toFixed(1)} • Brier{" "}
                    {totalScore.brier.toFixed(3)}
                  </Typography>
                )}
                {payload.cases.map((c) => {
                  const entry = participant.entries[c.id] ?? {};
                  const current = outcomes[c.id];
                  if (!current) return null;

                  return (
                    <Box
                      key={c.id}
                      mt={2}
                      p={1}
                      borderRadius={2}
                      bgcolor="#122f1f"
                    >
                      <Typography variant="subtitle1">
                        Fall {c.caseNumber}:{" "}
                        {current.outcome ? "Success" : "Fail"}
                      </Typography>
                      {!!c.name && c.name !== `Fall ${c.caseNumber}` && (
                        <Typography>{c.name}</Typography>
                      )}
                      <Box mt={1} p={1} borderRadius={2} bgcolor="#0e2417">
                        <Typography>
                          Preop gissning: {entry.preopGuess ?? "-"}%
                        </Typography>
                        <Typography sx={{ mt: 1 }}>
                          Postop/perop gissning: {entry.postopGuess ?? "-"}%
                        </Typography>
                      </Box>
                    </Box>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </Stack>

        <Card
          sx={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            borderRadius: 0,
            zIndex: 1200,
          }}
        >
          <CardContent>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography>
                {filledFields}/{totalFields} ifyllda
              </Typography>
              <Button
                variant="contained"
                disabled={filledFields !== totalFields}
              >
                Klar
              </Button>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={totalFields ? (filledFields / totalFields) * 100 : 0}
            />
          </CardContent>
        </Card>
      </Box>
    );
  };

  const renderAdmin = () => (
    <Stack spacing={2}>
      <Card>
        <CardContent>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography variant="h5">Admin</Typography>
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() =>
                  setCases((prev) => {
                    const nextIndex = prev.length + 1;
                    return [...prev, defaultCase(nextIndex)];
                  })
                }
              >
                Lägg till
              </Button>
              <Button variant="outlined" onClick={() => setIsAdmin(false)}>
                Deltagarläge
              </Button>
            </Stack>
          </Stack>
          <TextField
            fullWidth
            label="Sessionstitel (valfritt)"
            value={adminSessionTitle}
            onChange={(e) => setAdminSessionTitle(e.target.value)}
            sx={{ mt: 2 }}
          />
          <TextField
            fullWidth
            label="Låskod för deltagare"
            value={adminPassphrase}
            onChange={(e) => setAdminPassphrase(e.target.value)}
            sx={{ mt: 2 }}
          />
        </CardContent>
      </Card>

      {cases.map((c) => (
        <AdminCaseCard
          key={c.id}
          caseItem={c}
          onChange={(updated) =>
            setCases((prev) =>
              prev.map((item) => (item.id === c.id ? updated : item)),
            )
          }
          onRemove={(id) =>
            setCases((prev) => prev.filter((item) => item.id !== id))
          }
        />
      ))}

      <Card>
        <CardContent>
          <Typography variant="h6">Payload</Typography>
          {adminMessage && (
            <Alert sx={{ mt: 1 }} severity="info">
              {adminMessage}
            </Alert>
          )}
          <Stack
            direction={isMobile ? "column" : "row"}
            spacing={1}
            sx={{ mt: 1 }}
          >
            <Button
              fullWidth
              variant="contained"
              onClick={generatePayload}
              startIcon={<QrCodeIcon />}
            >
              Generera länkar
            </Button>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={() => {
                const blob = new Blob([JSON.stringify({ cases }, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "lsh-cases.json";
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              Exportera JSON
            </Button>
          </Stack>

          <TextField
            fullWidth
            multiline
            minRows={3}
            label="Importera JSON"
            value={importJson}
            onChange={(e) => setImportJson(e.target.value)}
            sx={{ mt: 1 }}
          />
          <Button
            variant="contained"
            startIcon={<FileUploadIcon />}
            onClick={handleImport}
            sx={{ mt: 1 }}
          >
            Importera
          </Button>

          {payloadHash && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2">Deltagar-URL:</Typography>
              <Typography sx={{ wordBreak: "break-all" }}>
                {payloadUrl}
              </Typography>
              {qrData && (
                <Box
                  component="img"
                  src={qrData}
                  alt="QR"
                  sx={{ mt: 1, width: 160 }}
                />
              )}
            </Box>
          )}
        </CardContent>
      </Card>
    </Stack>
  );

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: "100vh",
          background:
            "radial-gradient(circle at top, #23482e 0%, #0f2f1f 60%, #061b11 100%)",
          color: "#e6ffe9",
          pt: 0,
          pb: 4,
        }}
      >
        <AppBar position="static" sx={{ backgroundColor: "#132e1b" }}>
          <Toolbar>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              LSH Prediction Game
            </Typography>
            {!payload && (
              <Button
                color="inherit"
                onClick={() => setIsAdmin((prev) => !prev)}
              >
                {isAdmin ? "Deltagare" : "Admin"}
              </Button>
            )}
          </Toolbar>
        </AppBar>

        <Container maxWidth="sm" sx={{ mt: 2, mb: 6 }}>
          {!hasStarted ? (
            <IntroCard
              introImageSrc={introImageSrc}
              onStart={() => setHasStarted(true)}
            />
          ) : isAdmin ? (
            renderAdmin()
          ) : (
            renderParticipant()
          )}
        </Container>
      </Box>
    </ThemeProvider>
  );
}

export default App;
