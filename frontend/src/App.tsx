import { useEffect, useRef, useState } from "react";
import "./App.css";
import { Header } from "./components/ui/Header";
import type { HeaderApplyStatus } from "./components/ui/header/types";
import type { ImageOperation } from "./global/types";
import { useAuth } from "./hooks/useAuth";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { getApiErrorMessage } from "./services/api";
import { uploadImage } from "./services/image.service";
import {
  clearUploadHistory,
  getUploadHistory,
  type UploadHistoryItem,
} from "./services/upload-history.service";

type AuthPage = "login" | "register";
type HomeTab = "editor" | "recent";

function getDownloadExtension(mimetype: string) {
  if (mimetype === "image/jpeg") return "jpg";
  if (mimetype === "image/webp") return "webp";
  return "png";
}

function tabButtonClass(isActive: boolean) {
  return [
    "h-9 rounded-md px-3 text-sm font-medium transition-colors",
    isActive
      ? "bg-[var(--accent-soft)] text-[var(--heading)]"
      : "text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--heading)]",
  ].join(" ");
}

function App() {
  const [authPage, setAuthPage] = useState<AuthPage>("login");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sourcePreviewUrl, setSourcePreviewUrl] = useState<string | null>(null);
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(
    null,
  );
  const [applyStatus, setApplyStatus] = useState<HeaderApplyStatus>("idle");
  const [imageError, setImageError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<HomeTab>("editor");
  const [uploadHistory, setUploadHistory] = useState<UploadHistoryItem[]>([]);
  const [isHistoryLoading, setHistoryLoading] = useState(false);
  const sourcePreviewUrlRef = useRef<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    return () => {
      if (sourcePreviewUrlRef.current) {
        URL.revokeObjectURL(sourcePreviewUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!user) return;

    let ignore = false;

    async function loadUploadHistory() {
      setHistoryLoading(true);

      try {
        const history = await getUploadHistory();

        if (!ignore) {
          setUploadHistory(history);
        }
      } catch (error) {
        console.log("Erro ao carregar histórico:", error);
      } finally {
        if (!ignore) {
          setHistoryLoading(false);
        }
      }
    }

    void loadUploadHistory();

    return () => {
      ignore = true;
    };
  }, [user]);

  function handleImageSelected(file: File) {
    if (sourcePreviewUrlRef.current) {
      URL.revokeObjectURL(sourcePreviewUrlRef.current);
    }

    const nextPreviewUrl = URL.createObjectURL(file);

    sourcePreviewUrlRef.current = nextPreviewUrl;
    setSelectedFile(file);
    setSourcePreviewUrl(nextPreviewUrl);
    setProcessedImageUrl(null);
    setApplyStatus("idle");
    setImageError(null);
    setActiveTab("editor");
  }

  async function handleApplyChanges(operations: ImageOperation[]) {
    if (!selectedFile) return;

    setApplyStatus("processing");
    setImageError(null);

    try {
      const result = await uploadImage(selectedFile, operations);

      setProcessedImageUrl(result.outputImage.signedUrl);
      setApplyStatus("success");

      try {
        setUploadHistory(await getUploadHistory());
      } catch (historyError) {
        console.log("Erro ao atualizar histórico:", historyError);
      }
    } catch (error) {
      console.log("Erro ao processar imagem:", error);
      setImageError(
        getApiErrorMessage(
          error,
          "Could not process image. Check the backend console.",
        ),
      );
      setApplyStatus("error");
    }
  }

  async function handleClearHistory() {
    try {
      await clearUploadHistory();
      setUploadHistory([]);
    } catch (error) {
      console.log("Erro ao limpar histórico:", error);
    }
  }

  async function handleSaveImage() {
    const imageUrl = processedImageUrl ?? sourcePreviewUrl;

    if (!imageUrl || !selectedFile) return;

    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const fileNameWithoutExtension = selectedFile.name.replace(
        /\.[^/.]+$/,
        "",
      );
      const suffix = processedImageUrl ? "-processed" : "";
      const extension = getDownloadExtension(blob.type || selectedFile.type);
      const anchor = document.createElement("a");

      anchor.href = objectUrl;
      anchor.download = `${fileNameWithoutExtension}${suffix}.${extension}`;
      anchor.click();
      URL.revokeObjectURL(objectUrl);
    } catch (error) {
      console.log("Erro ao salvar imagem:", error);
      window.open(imageUrl, "_blank", "noopener,noreferrer");
    }
  }

  if (user) {
    const visibleImageUrl = processedImageUrl ?? sourcePreviewUrl;

    return (
      <>
        <Header
          onImageSelected={handleImageSelected}
          onApplyChanges={handleApplyChanges}
          onSaveImage={handleSaveImage}
          canSave={Boolean(visibleImageUrl)}
          applyStatus={applyStatus}
        />

        <main className="px-4 py-8 text-[var(--text)] sm:px-6">
          <div className="mx-auto grid max-w-5xl gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold">Image processing</h1>
                {selectedFile && (
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {selectedFile.name}
                  </p>
                )}
              </div>

              <div className="flex rounded-md border border-[var(--border)] bg-[var(--surface)] p-1">
                <button
                  type="button"
                  className={tabButtonClass(activeTab === "editor")}
                  onClick={() => setActiveTab("editor")}
                >
                  Editor
                </button>

                <button
                  type="button"
                  className={tabButtonClass(activeTab === "recent")}
                  onClick={() => setActiveTab("recent")}
                >
                  Recent
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              {activeTab === "recent" && uploadHistory.length > 0 && (
                <button
                  type="button"
                  className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-muted)]"
                  onClick={handleClearHistory}
                >
                  Clear
                </button>
              )}
            </div>

            {imageError && (
              <div className="rounded-md border border-[var(--danger)] bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
                {imageError}
              </div>
            )}

            {activeTab === "editor" &&
              (visibleImageUrl ? (
                <section className="grid gap-4">
                  <div className="overflow-hidden rounded-md border border-[var(--border)] bg-[var(--surface)]">
                    <img
                      src={visibleImageUrl}
                      alt={
                        processedImageUrl
                          ? "Processed image preview"
                          : "Selected image preview"
                      }
                      className="max-h-[70vh] w-full object-contain"
                    />
                  </div>

                  {processedImageUrl && sourcePreviewUrl && (
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="grid gap-2">
                        <a
                          href={sourcePreviewUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-medium text-[var(--heading)]"
                        >
                          Imagem Original:
                        </a>
                        <div className="overflow-hidden rounded-md border border-[var(--border)] bg-[var(--surface)]">
                          <img
                            src={sourcePreviewUrl}
                            alt="Original image preview"
                            className="h-64 w-full object-contain"
                          />
                        </div>
                      </div>

                      <div className="grid gap-2">
                        <a
                          href={processedImageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-medium text-[var(--heading)]"
                        >
                          Imagem Processada:
                        </a>
                        <div className="overflow-hidden rounded-md border border-[var(--border)] bg-[var(--surface)]">
                          <img
                            src={processedImageUrl}
                            alt="Processed image preview"
                            className="h-64 w-full object-contain"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              ) : (
                <div className="rounded-md border border-dashed border-[var(--border)] bg-[var(--surface)]/80 px-4 py-10 text-center text-sm text-[var(--muted)]">
                  Add or paste an image to start editing.
                </div>
              ))}

            {activeTab === "recent" &&
              (isHistoryLoading ? (
                <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-10 text-center text-sm text-[var(--muted)]">
                  Loading recent uploads...
                </div>
              ) : uploadHistory.length > 0 ? (
                <section className="grid gap-4">
                  {uploadHistory.map((item) => (
                    <article
                      key={item.id}
                      className="grid gap-3 rounded-md border border-[var(--border)] bg-[var(--surface)] p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-semibold">
                          {item.fileName}
                        </h2>
                        <time
                          dateTime={item.createdAt}
                          className="text-xs text-[var(--muted)]"
                        >
                          {new Date(item.createdAt).toLocaleString()}
                        </time>
                      </div>

                      <div className="grid gap-3 md:grid-cols-2">
                        <a
                          href={item.originalImage.signedUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="grid gap-2"
                        >
                          <span className="text-xs font-medium text-[var(--text)]">
                            Original
                          </span>
                          <img
                            src={item.originalImage.signedUrl}
                            alt={`${item.fileName} original`}
                            className="h-48 w-full rounded-md border border-[var(--border)] bg-[var(--surface-soft)] object-contain"
                          />
                        </a>

                        <a
                          href={item.outputImage.signedUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="grid gap-2"
                        >
                          <span className="text-xs font-medium text-[var(--text)]">
                            Processed
                          </span>
                          <img
                            src={item.outputImage.signedUrl}
                            alt={`${item.fileName} processed`}
                            className="h-48 w-full rounded-md border border-[var(--border)] bg-[var(--surface-soft)] object-contain"
                          />
                        </a>
                      </div>
                    </article>
                  ))}
                </section>
              ) : (
                <div className="rounded-md border border-dashed border-[var(--border)] bg-[var(--surface)]/80 px-4 py-10 text-center text-sm text-[var(--muted)]">
                  Your processed uploads will appear here.
                </div>
              ))}
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      {authPage === "login" ? (
        <LoginPage onSwitchToRegister={() => setAuthPage("register")} />
      ) : (
        <RegisterPage onSwitchToLogin={() => setAuthPage("login")} />
      )}
    </>
  );
}

export default App;
