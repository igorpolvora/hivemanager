// Exemplo de uso do componente DocumentUpload

import DocumentUpload from "@/components/DocumentUpload";

export default function EmployeeDocumentsPage({ params }: { params: { id: string } }) {
  const handleUploadComplete = () => {
    // Recarregar lista de documentos ou mostrar mensagem de sucesso
    console.log("Upload concluído!");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Documentos do Colaborador</h1>

      <DocumentUpload
        employeeId={params.id}
        onUploadComplete={handleUploadComplete}
      />
    </div>
  );
}