"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { memo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { emptyFormSchema } from "@/app/signup/schema";

// Bolt Optimization: Pre-instantiate Zod resolver at module scope to avoid
// recreating the resolver closure on every render pass and maintain stable reference.
const resolver = zodResolver(emptyFormSchema);

// Bolt Optimization: Wrap RLForm with React.memo to prevent unnecessary re-renders
// when parent components or layout state change.
export const RLForm = memo(function RLForm() {
export function RLForm() {
  // Use state to persist latest error message even across form submissions.
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Set up the form with the Zod schema and a resolver.
  // Bolt Optimization: Destructure useForm state directly to avoid property
  // accesses through object references and disable the submit button during submission
  // to avoid duplicate concurrent in-flight requests.
  const {
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<z.infer<typeof emptyFormSchema>>({
    resolver,
  const form = useForm<z.infer<typeof emptyFormSchema>>({
    resolver: zodResolver(emptyFormSchema),
  });

  // Define a submit handler called when the form is submitted. It sends the
  // form data to an API endpoint and redirects to the welcome page on success.
  async function onSubmit(values: z.infer<typeof emptyFormSchema>) {
    // values is guaranteed to be of the correct type by the Zod schema.
    const result = await fetch("/rate-limiting/test", {
      body: JSON.stringify(values),
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Check if the request was successful and redirect to the welcome page if
    // so. Otherwise, set the error message.
    const statusText = result?.statusText || "Service error";
    const error = await result.json();
    setErrorMessage(error?.message || error.error || statusText);
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="form">
        <button
          type="submit"
          className="button-primary form-button"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Submitting..." : "Push me"}
        </button>
      </form>
      {errorMessage && <code>{errorMessage}</code>}
    </>
  );
});
