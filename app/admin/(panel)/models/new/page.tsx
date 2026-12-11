import type { Metadata } from "next";
import { ModelForm } from "@/components/admin/model-form";

export const metadata: Metadata = {
  title: "New Model",
  description: "Create a new Tigard Cars vehicle.",
};

export default function AdminNewModelPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New model</h1>
        <p className="mt-1 text-sm text-fg/55">
          Add a vehicle to the Tigard Cars catalog.
        </p>
      </div>
      <ModelForm />
    </div>
  );
}
