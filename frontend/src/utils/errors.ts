import axios from "axios";
export function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      { message?: string; errors?: { message?: string }[] } | undefined;
    return (
      data?.errors
        ?.map((e) => e.message)
        .filter(Boolean)
        .join(", ") ||
      data?.message ||
      error.message ||
      "Request failed"
    );
  }
  return error instanceof Error ? error.message : "Something went wrong";
}
