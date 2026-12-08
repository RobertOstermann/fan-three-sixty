import { useState } from "react";
import {
  useAppHotkeyList,
  useCustomHotkeys,
  useHotkeyRecorder,
} from "@tanstack/react-hotkeys";
import { ChevronDown, Copy } from "lucide-react";

import type { ShortcutRecorderButtonProps } from "@/router/routes/_app/-components/layout/shortcuts/ShortcutRecorderButton";
import { ShortcutRecorderButton } from "@/router/routes/_app/-components/layout/shortcuts/ShortcutRecorderButton";
import { useShortcutActions } from "@/router/routes/_app/-components/layout/shortcuts/useShortcutActions";
import type { ShortcutTarget } from "@/router/routes/_app/-components/layout/shortcuts/useShortcutValidation";
import { useShortcutValidation } from "@/router/routes/_app/-components/layout/shortcuts/useShortcutValidation";

import { ConfirmDialog } from "@/components/custom/dialog/ConfirmDialog";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/shadcn/ui/dropdown-menu";
import { useUserShortcuts } from "@/helper/shortcuts/useUserShortcuts";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type ShortcutSection = {
  id: string;
  heading: TranslationKey;
  rows: ShortcutRowProps[];
};

/**
 * The Keyboard Shortcuts dialog's content: the app hotkeys, which users can
 * rebind, and every page and action the current role has, which users can give
 * a shortcut. Selecting a shortcut's keys records a new chord; Esc or Tab
 * cancels, and Backspace resets an app hotkey or removes a action shortcut.
 */
export function KeyboardShortcutsDialogContent() {
  const { t } = useTranslation();
  const appHotkeyList = useAppHotkeyList();
  const {
    customHotkeys,
    setCustomHotkey,
    resetCustomHotkey,
    resetCustomHotkeys,
  } = useCustomHotkeys();
  const {
    actionHotkeys,
    setActionHotkey,
    resetActionHotkeys,
    otherEmails,
    copyFrom,
  } = useUserShortcuts();
  const groups = useShortcutActions();
  const validateShortcut = useShortcutValidation();
  const [recording, setRecording] = useState<ShortcutTarget>();
  const [error, setError] = useState<string>();
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const [copyFromEmail, setCopyFromEmail] = useState<string>();

  const recorder = useHotkeyRecorder({
    validate: (hotkey, context) =>
      recording ? validateShortcut(recording, hotkey, context) : false,
    onReject: (rejection) => setError(rejection.message),
    onRecord: (hotkey, context) => {
      if (recording?.kind === "app") {
        setCustomHotkey(recording.id, hotkey, context);
      } else if (recording?.kind === "action") {
        setActionHotkey(recording.id, hotkey);
      }
      setRecording(undefined);
      setError(undefined);
    },
    onClear: () => {
      if (recording?.kind === "app") resetCustomHotkey(recording.id);
      else if (recording?.kind === "action")
        setActionHotkey(recording.id, null);
      recorder.cancelRecording();
    },
    onCancel: () => {
      setRecording(undefined);
      setError(undefined);
    },
  });

  const isRecording = (target: ShortcutTarget) =>
    recorder.isRecording &&
    recording?.kind === target.kind &&
    recording.id === target.id;

  const toggleRecording = (target: ShortcutTarget) => {
    if (isRecording(target)) {
      recorder.cancelRecording();
      return;
    }
    setError(undefined);
    setRecording(target);
    recorder.startRecording();
  };

  const generalSection: ShortcutSection = {
    id: "general",
    heading: "components.keyboard_shortcuts.general",
    rows: appHotkeyList.map(({ appHotkey, isCustom }) => {
      const target: ShortcutTarget = { kind: "app", id: appHotkey.id };
      const label = appHotkey.meta?.label
        ? t(appHotkey.meta.label)
        : appHotkey.id;
      return {
        id: appHotkey.id,
        label,
        hotkey: appHotkey.hotkey ?? undefined,
        isRecording: isRecording(target),
        onToggleRecording: () => toggleRecording(target),
        onCancelRecording: () => recorder.cancelRecording(),
        clear: isCustom
          ? {
              icon: "reset",
              onClear: () => resetCustomHotkey(appHotkey.id),
            }
          : undefined,
      };
    }),
  };
  // Entries with an app hotkey are rebound under General
  const actionSections = groups.map((group): ShortcutSection => ({
    id: group.id,
    heading: group.heading,
    rows: group.actions
      .filter((action) => !action.shortcut)
      .map((action): ShortcutRowProps => {
        const target: ShortcutTarget = { kind: "action", id: action.id };
        const hotkey = actionHotkeys[action.id];
        return {
          id: action.id,
          label: t(action.label, action.labelOptions),
          hotkey,
          isRecording: isRecording(target),
          onToggleRecording: () => toggleRecording(target),
          onCancelRecording: () => recorder.cancelRecording(),
          clear: hotkey
            ? {
                icon: "remove",
                onClear: () => setActionHotkey(action.id, null),
              }
            : undefined,
        };
      }),
  }));
  const sections = [generalSection, ...actionSections].filter(
    (section) => section.rows.length > 0,
  );

  const shortcutActionIds = actionSections.flatMap((section) =>
    section.rows.map((row) => row.id),
  );

  const hasChanges =
    Object.keys(customHotkeys).length > 0 ||
    Object.keys(actionHotkeys).length > 0;

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          <Typography text="components.keyboard_shortcuts.title" />
        </DialogTitle>
        <DialogDescription>
          <Typography text="components.keyboard_shortcuts.description" />
        </DialogDescription>
      </DialogHeader>
      <div className="-mx-6 flex min-h-0 flex-col gap-4 overflow-y-auto px-6">
        {sections.map((section) => (
          <section key={section.id} className="flex flex-col">
            <Typography
              as="h3"
              className="text-xs font-medium text-muted-foreground"
              text={section.heading}
            />
            <ul className="flex flex-col divide-y">
              {section.rows.map((row) => (
                <ShortcutRow key={row.id} {...row} />
              ))}
            </ul>
          </section>
        ))}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : (
        <Typography
          as="p"
          className="text-sm text-muted-foreground"
          text="components.keyboard_shortcuts.hint"
        />
      )}
      <DialogFooter>
        {otherEmails.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" className="sm:me-auto" />}
              onClick={() => recorder.cancelRecording()}
            >
              <Copy />
              <Typography text="components.keyboard_shortcuts.copy_from.button" />
              <ChevronDown />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {otherEmails.map((email) => (
                <DropdownMenuItem
                  key={email}
                  onClick={() => setCopyFromEmail(email)}
                >
                  {email}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <Button
          variant="outline"
          disabled={!hasChanges}
          onClick={() => {
            recorder.cancelRecording();
            setIsConfirmingReset(true);
          }}
        >
          <Typography text="components.keyboard_shortcuts.reset_all" />
        </Button>
      </DialogFooter>
      <ConfirmDialog
        open={isConfirmingReset}
        onOpenChange={setIsConfirmingReset}
        title="components.keyboard_shortcuts.reset_all_confirm.title"
        description="components.keyboard_shortcuts.reset_all_confirm.description"
        confirmLabel="components.keyboard_shortcuts.reset_all"
        onConfirm={() => {
          resetCustomHotkeys();
          resetActionHotkeys();
        }}
      />
      <ConfirmDialog
        open={copyFromEmail !== undefined}
        onOpenChange={(open) => !open && setCopyFromEmail(undefined)}
        title="components.keyboard_shortcuts.copy_from.title"
        description="components.keyboard_shortcuts.copy_from.description"
        descriptionOptions={{ email: copyFromEmail ?? "" }}
        confirmLabel="components.keyboard_shortcuts.copy_from.confirm"
        variant="default"
        onConfirm={() => {
          if (copyFromEmail) copyFrom(copyFromEmail, shortcutActionIds);
        }}
      />
    </>
  );
}

type ShortcutRowProps = Pick<
  ShortcutRecorderButtonProps,
  "hotkey" | "isRecording" | "onToggleRecording" | "onCancelRecording" | "clear"
> & {
  id: string;
  /** Already translated */
  label: string;
};

function ShortcutRow(props: ShortcutRowProps) {
  const {
    label,
    hotkey,
    isRecording,
    onToggleRecording,
    onCancelRecording,
    clear,
  } = props;

  return (
    <li className="flex items-center justify-between gap-2 py-2 text-sm">
      <span className="flex-1">{label}</span>
      <ShortcutRecorderButton
        className="gap-2"
        actionLabel={label}
        hotkey={hotkey}
        isRecording={isRecording}
        onToggleRecording={onToggleRecording}
        onCancelRecording={onCancelRecording}
        clear={clear}
      />
    </li>
  );
}
