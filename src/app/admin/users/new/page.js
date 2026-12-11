"use client";

import FormPageLayout from "@/components/layout/FormPageLayout";
import UsuarioForm from "@/components/admin/usuarios/UsuarioForm";

export default function NewUserPage() {
  return (
    <FormPageLayout
      title="Crear Usuario"
      description="Completá los datos para registrar un nuevo ciudadano o administrador y vincular su localidad de origen."
      backHref="/admin/users"
      backLabel="Volver a usuarios"
    >
      <UsuarioForm />
    </FormPageLayout>
  );
}
