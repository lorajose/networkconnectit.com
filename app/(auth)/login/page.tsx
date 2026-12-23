import { AuthLocaleText } from "@/components/marketing/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";
import { Badge } from "@/components/ui/badge";
import { normalizeAppCallbackUrl } from "@/lib/app-paths";

type LoginPageProps = {
  searchParams?: {
    bootstrap?: string;
    callbackUrl?: string;
    email?: string;
    error?: string;
    reset?: string;
  };
};

function getErrorMessage(error?: string) {
  if (!error) {
    return "";
  }

  if (error === "CredentialsSignin") {
    return "Sign in failed. Check the email and password for the account.";
  }

  return "Authentication could not be completed.";
}

function getNoticeMessage(bootstrap?: string, email?: string, reset?: string) {
  if (reset === "success") {
    return "Password reset completed. Sign in with your new password.";
  }

  if (bootstrap !== "success") {
    return "";
  }

  if (email) {
    return `First internal admin created for ${email}. Sign in with the new account to finish setup.`;
  }

  return "First internal admin created successfully. Sign in to finish setup.";
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  const callbackUrl = normalizeAppCallbackUrl(searchParams?.callbackUrl);

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="min-w-0 space-y-6">
          <div className="relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/70 p-6 shadow-[0_24px_80px_rgba(8,15,31,0.22)] sm:p-8">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.16),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.12),_transparent_32%)]" />
            <div className="pointer-events-none absolute inset-0 opacity-70">
              <div className="absolute left-10 top-10 h-2 w-2 animate-pulse rounded-full bg-sky-300/90" />
              <div className="absolute left-12 top-11 h-px w-28 bg-gradient-to-r from-sky-300/70 to-transparent" />
              <div className="absolute left-40 top-24 h-2 w-2 animate-pulse rounded-full bg-cyan-200/90 [animation-delay:300ms]" />
              <div className="absolute left-42 top-25 h-px w-24 bg-gradient-to-r from-cyan-200/60 to-transparent" />
              <div className="absolute right-20 top-20 h-2 w-2 animate-pulse rounded-full bg-sky-400/80 [animation-delay:700ms]" />
              <div className="absolute bottom-16 right-24 h-2 w-2 animate-pulse rounded-full bg-emerald-300/80 [animation-delay:900ms]" />
              <div className="absolute bottom-14 right-24 h-px w-20 bg-gradient-to-l from-emerald-300/50 to-transparent" />
            </div>

            <div className="relative space-y-6">
              <Badge variant="outline"><AuthLocaleText en="Client Operations Portal" es="Portal de operaciones para clientes" /></Badge>
              <div className="space-y-4">
                <h1 className="break-words text-3xl font-semibold tracking-tight sm:text-5xl">
                  NetworkConnectIT Security Command Center
                </h1>
                <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                  <AuthLocaleText en="Centralized monitoring and management for your security and network infrastructure." es="Monitoreo y gestión centralizados de su infraestructura de seguridad y redes." />
                </p>
                <p className="max-w-2xl text-base leading-7 text-muted-foreground">
                  <AuthLocaleText en="Our Command Center gives your team one place to review cameras, network equipment, site health, operational alerts, project documentation, and deployment records. From day-to-day visibility to long-term infrastructure oversight, NetworkConnectIT helps keep your systems secure, reliable, and running with confidence." es="Command Center reúne cámaras, redes, estado de sitios, alertas, documentación de proyectos y registros de instalaciones en un solo lugar. NetworkConnectIT le ayuda a mantener sus sistemas seguros, confiables y operativos." />
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
                  <p className="text-sm font-semibold text-foreground">
                    <AuthLocaleText en="Real-time infrastructure visibility" es="Visibilidad de la infraestructura en tiempo real" />
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    <AuthLocaleText en="Monitor cameras, network devices, and site conditions from one operational view." es="Monitoree cámaras, dispositivos de red y condiciones del sitio desde una vista operativa." />
                  </p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
                  <p className="text-sm font-semibold text-foreground">
                    <AuthLocaleText en="Alerts and system health" es="Alertas y estado del sistema" />
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    <AuthLocaleText en="Track active issues, offline equipment, and monitoring status before they become bigger problems." es="Siga las incidencias, los equipos desconectados y el monitoreo antes de que surjan problemas mayores." />
                  </p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
                  <p className="text-sm font-semibold text-foreground">
                    <AuthLocaleText en="Project and installation tracking" es="Seguimiento de proyectos e instalaciones" />
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    <AuthLocaleText en="Access commissioning records, site documentation, and delivery details for every installation." es="Acceda a los registros de puesta en marcha, documentación del sitio y detalles de entrega de cada instalación." />
                  </p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
                  <p className="text-sm font-semibold text-foreground">
                    <AuthLocaleText en="Topology and device mapping" es="Topología y mapa de dispositivos" />
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    <AuthLocaleText en="Understand how routers, switches, NVRs, cameras, and access points are connected across your environment." es="Comprenda cómo se conectan los routers, switches, NVR, cámaras y puntos de acceso." />
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-border/70 bg-card/70 p-5">
              <p className="text-sm font-medium text-foreground">
                <AuthLocaleText en="Designed for distributed operations" es="Diseñado para operaciones distribuidas" />
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                <AuthLocaleText en="Ideal for multi-site businesses, property managers, retail chains, security teams, and facility operations." es="Ideal para empresas con múltiples sedes, administradores de propiedades, comercios y equipos de seguridad e instalaciones." />
              </p>
            </div>
            <div className="rounded-3xl border border-border/70 bg-card/70 p-5">
              <p className="text-sm font-medium text-foreground">
                <AuthLocaleText en="Secure operational access" es="Acceso operativo seguro" />
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                <AuthLocaleText en="Give approved stakeholders a controlled way to review system status, documentation, and active issues." es="Permita que los usuarios autorizados consulten el estado, la documentación y las incidencias del sistema." />
              </p>
            </div>
            <div className="rounded-3xl border border-border/70 bg-card/70 p-5">
              <p className="text-sm font-medium text-foreground">
                <AuthLocaleText en="Built for long-term service" es="Diseñado para servicio a largo plazo" />
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                <AuthLocaleText en="Support handoff, maintenance, expansion planning, and day-to-day operational insight through one platform." es="Gestione las entregas, el mantenimiento, la planificación de expansiones y la operación diaria desde una sola plataforma." />
              </p>
            </div>
          </div>
        </div>

        <SignInForm
          callbackUrl={callbackUrl}
          errorMessage={getErrorMessage(searchParams?.error)}
          initialEmail={searchParams?.email}
          noticeMessage={getNoticeMessage(
            searchParams?.bootstrap,
            searchParams?.email,
            searchParams?.reset
          )}
        />
      </div>
    </main>
  );
}
