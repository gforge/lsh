import {
  Box,
  Card,
  CardContent,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SentimentVeryDissatisfiedIcon from "@mui/icons-material/SentimentVeryDissatisfied";
import SentimentVerySatisfiedIcon from "@mui/icons-material/SentimentVerySatisfied";
import type { VisibleCase, ParticipantEntry } from "../types";
import { GuessStatusIcon, InputSlider } from "./Inputs";

type ParticipantCaseCardProps = {
  caseItem: VisibleCase;
  entry: ParticipantEntry;
  readOnly?: boolean;
  onChange: (updated: ParticipantEntry) => void;
};

export function ParticipantCaseCard({
  caseItem,
  entry,
  readOnly = false,
  onChange,
}: ParticipantCaseCardProps) {
  return (
    <Card key={caseItem.id} sx={{ borderRadius: 3 }}>
      <CardContent>
        <Typography variant="h6">Fall {caseItem.caseNumber}</Typography>
        <Typography variant="body2">
          {caseItem.name || `Fall ${caseItem.caseNumber}`}
        </Typography>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={{ xs: 0.25, sm: 2 }}
          mt={0.5}
        >
          <Typography
            variant="caption"
            sx={{ color: "#a9d8a5", display: "block" }}
          >
            Preop bilder: {caseItem.preopAvailable ? "Finns" : "Finns ej"}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "#a9d8a5", display: "block" }}
          >
            Postop/perop bilder:{" "}
            {caseItem.postopAvailable ? "Finns" : "Finns ej"}
          </Typography>
        </Stack>
        <Stack spacing={2} mt={1}>
          <Box>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Typography>Preop bilder (gissning)</Typography>
              <Stack direction="row" alignItems="center" spacing={1}>
                <GuessStatusIcon value={entry.preopGuess} />
                <Typography variant="caption" sx={{ color: "#aac8a4" }}>
                  {entry.preopGuess ?? "-"}%
                </Typography>
              </Stack>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center">
              <SentimentVeryDissatisfiedIcon sx={{ color: "#d32f2f" }} />
              <InputSlider
                value={entry.preopGuess}
                onChange={(v) => onChange({ ...entry, preopGuess: v })}
                disabled={!caseItem.preopAvailable || readOnly}
              />
              <SentimentVerySatisfiedIcon sx={{ color: "#3fa34d" }} />
            </Stack>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mt={0.75}
            >
              <Typography variant="caption" sx={{ color: "#aac8a4" }}>
                0
              </Typography>
              <Typography variant="caption" sx={{ color: "#aac8a4" }}>
                50
              </Typography>
              <Typography variant="caption" sx={{ color: "#aac8a4" }}>
                100
              </Typography>
            </Box>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mt={0.25}
              mb={0.75}
            >
              <Typography variant="caption" sx={{ color: "#aac8a4" }}>
                Haveri
              </Typography>
              <Typography variant="caption" sx={{ color: "#f2c94c" }}>
                50% (neutral)
              </Typography>
              <Typography variant="caption" sx={{ color: "#aac8a4" }}>
                Går bra
              </Typography>
            </Box>
            <TextField
              type="number"
              value={entry.preopGuess ?? ""}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (Number.isNaN(value)) return;
                const safe = Math.min(100, Math.max(0, value));
                onChange({ ...entry, preopGuess: safe });
              }}
              InputProps={{
                endAdornment: <Typography sx={{ ml: 1 }}>%</Typography>,
              }}
              disabled={!caseItem.preopAvailable || readOnly}
              fullWidth
            />
          </Box>

          <Box>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Typography>Postop/perop bilder (gissning)</Typography>
              <Stack direction="row" alignItems="center" spacing={1}>
                <GuessStatusIcon value={entry.postopGuess} />
                <Typography variant="caption" sx={{ color: "#aac8a4" }}>
                  {entry.postopGuess ?? "-"}%
                </Typography>
              </Stack>
            </Stack>
            <Stack direction="row" spacing={1} alignItems="center">
              <SentimentVeryDissatisfiedIcon sx={{ color: "#d32f2f" }} />
              <InputSlider
                value={entry.postopGuess}
                onChange={(v) => onChange({ ...entry, postopGuess: v })}
                disabled={!caseItem.postopAvailable || readOnly}
              />
              <SentimentVerySatisfiedIcon sx={{ color: "#3fa34d" }} />
            </Stack>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mt={0.75}
            >
              <Typography variant="caption" sx={{ color: "#aac8a4" }}>
                0
              </Typography>
              <Typography variant="caption" sx={{ color: "#aac8a4" }}>
                50
              </Typography>
              <Typography variant="caption" sx={{ color: "#aac8a4" }}>
                100
              </Typography>
            </Box>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mt={0.25}
              mb={0.75}
            >
              <Typography variant="caption" sx={{ color: "#aac8a4" }}>
                Haveri
              </Typography>
              <Typography variant="caption" sx={{ color: "#f2c94c" }}>
                50% (neutral)
              </Typography>
              <Typography variant="caption" sx={{ color: "#aac8a4" }}>
                Går bra
              </Typography>
            </Box>
            <TextField
              type="number"
              value={entry.postopGuess ?? ""}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (Number.isNaN(value)) return;
                const safe = Math.min(100, Math.max(0, value));
                onChange({ ...entry, postopGuess: safe });
              }}
              InputProps={{
                endAdornment: <Typography sx={{ ml: 1 }}>%</Typography>,
              }}
              disabled={!caseItem.postopAvailable || readOnly}
              fullWidth
            />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
