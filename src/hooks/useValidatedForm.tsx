"use client";
import { useId } from "react";
import {
  useForm,
  type FieldValues,
  type FieldPath,
  type UseFormProps,
  type RegisterOptions,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";

export function useValidatedForm<I extends FieldValues, O extends FieldValues>(
  schema: z.ZodType<O, I>,
  options?: Omit<
    UseFormProps<NoInfer<I>, unknown, NoInfer<O>>,
    "resolver" | "shouldUseNativeValidation"
  >,
) {
  const id = useId();
  const form = useForm<I, unknown, O>({
    ...options,
    resolver: zodResolver(schema),
  });
  function describe(name: FieldPath<I>) {
    const { invalid } = form.getFieldState(name, form.formState);
    return {
      "aria-invalid": invalid,
      "aria-describedby": invalid ? id + "-" + name : undefined,
    };
  }
  function field<K extends FieldPath<I>>(
    name: K,
    rules?: RegisterOptions<I, K>,
  ) {
    return { ...form.register(name, rules), ...describe(name) };
  }
  function error(name: FieldPath<I>) {
    const message = form.getFieldState(name, form.formState).error?.message;
    return message ? (
      <span
        id={id + "-" + name}
        role="alert"
        className="text-sm font-medium text-red-700 dark:text-red-400"
      >
        {message}
      </span>
    ) : null;
  }
  return { ...form, field, describe, error };
}
