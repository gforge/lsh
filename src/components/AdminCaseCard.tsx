import {
  Card,
  CardContent,
  IconButton,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import type { CaseModel } from "../types";

type AdminCaseCardProps = {
  caseItem: CaseModel;
  onChange: (updated: CaseModel) => void;
  onRemove: (id: string) => void;
};

export function AdminCaseCard({
  caseItem,
  onChange,
  onRemove,
}: AdminCaseCardProps) {
  return (
    <Card>
      <CardContent>
        <Stack spacing={1}>
          <Stack direction="row" spacing={1} alignItems="center">
            <TextField
              label="Fall"
              type="number"
              size="small"
              value={caseItem.caseNumber}
              onChange={(e) => {
                const newNumber = Number(e.target.value);
                if (Number.isNaN(newNumber) || newNumber < 1) return;
                onChange({
                  ...caseItem,
                  caseNumber: newNumber,
                  name:
                    !caseItem.name || caseItem.name.startsWith("Fall")
                      ? `Fall ${newNumber}`
                      : caseItem.name,
                });
              }}
            />
            <TextField
              label="Titel"
              size="small"
              value={caseItem.name}
              onChange={(e) => onChange({ ...caseItem, name: e.target.value })}
              fullWidth
            />
            <IconButton onClick={() => onRemove(caseItem.id)}>
              <DeleteIcon />
            </IconButton>
          </Stack>

          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <Typography>Preop bilder</Typography>
            <ToggleButtonGroup
              exclusive
              value={caseItem.preopAvailable ? "yes" : "no"}
              onChange={(_, value) => {
                if (!value) return;
                onChange({ ...caseItem, preopAvailable: value === "yes" });
              }}
              size="small"
              sx={{ minWidth: 180 }}
            >
              <ToggleButton
                value="yes"
                sx={{ minWidth: 84, flex: 1, textTransform: "none" }}
              >
                Ja
              </ToggleButton>
              <ToggleButton
                value="no"
                sx={{ minWidth: 84, flex: 1, textTransform: "none" }}
              >
                Nej
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>

          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <Typography>Perop/Postop bilder</Typography>
            <ToggleButtonGroup
              exclusive
              value={caseItem.postopAvailable ? "yes" : "no"}
              onChange={(_, value) => {
                if (!value) return;
                onChange({ ...caseItem, postopAvailable: value === "yes" });
              }}
              size="small"
              sx={{ minWidth: 180 }}
            >
              <ToggleButton
                value="yes"
                sx={{ minWidth: 84, flex: 1, textTransform: "none" }}
              >
                Ja
              </ToggleButton>
              <ToggleButton
                value="no"
                sx={{ minWidth: 84, flex: 1, textTransform: "none" }}
              >
                Nej
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>

          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            <Typography>Utfall</Typography>
            <ToggleButtonGroup
              exclusive
              value={caseItem.outcome ? "success" : "fail"}
              onChange={(_, value) => {
                if (!value) return;
                onChange({ ...caseItem, outcome: value === "success" });
              }}
              size="small"
              sx={{ minWidth: 180 }}
            >
              <ToggleButton
                value="success"
                sx={{ minWidth: 84, flex: 1, textTransform: "none" }}
              >
                Success
              </ToggleButton>
              <ToggleButton
                value="fail"
                sx={{ minWidth: 84, flex: 1, textTransform: "none" }}
              >
                Fail
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}
