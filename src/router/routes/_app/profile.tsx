import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { pageHead } from "@/router/utils/seo";

import { PageHeader } from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { Card, CardContent } from "@/components/shadcn/ui/card";
import { useAppForm } from "@/helper/tanstack/tanstackFormHook";
import { useTRPC } from "@/helper/trpc";
import { useRefreshViewer } from "@/helper/useRefreshViewer";
import { tKey } from "@/i18n/constants";
import { profileSchema } from "@/server/users/userSchema";
import { useToasts } from "@/store/local/toast/useToasts";

// Open to every role, since everyone can order
export const Route = createFileRoute("/_app/profile")({
  head: pageHead("components.nav.profile"),
  component: ProfilePage,
});

function ProfilePage() {
  const { viewer } = Route.useRouteContext();

  const trpc = useTRPC();
  const refreshViewer = useRefreshViewer();
  const toasts = useToasts();
  const save = useMutation(
    trpc.profile.update.mutationOptions({
      // The sidebar shows the name
      onSuccess: () => void refreshViewer(),
      onError: () => toasts.queue({ text: tKey("pages.profile.error") }),
    }),
  );

  // Read once, so a background refetch doesn't reset what is being typed
  const [defaultValues] = useState(() => ({ name: viewer.user.name }));
  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: profileSchema },
    onSubmit: ({ value }) => save.mutate(value),
  });

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      <PageHeader
        title={<Typography text="pages.profile.title" />}
        subtitle={viewer.user.email}
      />
      <Card>
        <CardContent>
          <form.AppForm>
            {/* eslint-disable-next-line react/forbid-elements */}
            <form
              className="flex flex-col gap-4"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                void form.handleSubmit();
              }}
            >
              <form.AppField name="name">
                {(field) => (
                  <field.TextField
                    label="pages.profile.name"
                    inputProps={{ autoComplete: "name" }}
                  />
                )}
              </form.AppField>
              <Typography
                className="text-sm text-muted-foreground"
                text="pages.profile.name_description"
              />
              <form.SubmitButton
                status={save.status}
                onStatusReset={() => save.reset()}
              >
                <Typography text="text.save" />
              </form.SubmitButton>
            </form>
          </form.AppForm>
        </CardContent>
      </Card>
    </div>
  );
}
