"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type Registro = { id: string; created_at: string; nombre: string | null; email: string | null; fuente: string | null };

// Fecha local en formato YYYY-MM-DD (para el input type="date")
const hoy = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export function RegistrosRealtime() {
  const [dia, setDia] = useState(hoy());
  const [total, setTotal] = useState<number | null>(null);
  const [totalDia, setTotalDia] = useState<number | null>(null);
  const [filas, setFilas] = useState<Registro[]>([]);
  const [vivo, setVivo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    // Día completo en hora local del navegador
    const inicio = new Date(`${dia}T00:00:00`);
    const fin = new Date(inicio.getTime() + 24 * 60 * 60 * 1000);

    const [all, delDia] = await Promise.all([
      supabase.from("registros").select("id", { count: "exact", head: true }),
      supabase
        .from("registros")
        .select("id, created_at, nombre, email, fuente", { count: "exact" })
        .gte("created_at", inicio.toISOString())
        .lt("created_at", fin.toISOString())
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

    if (all.error || delDia.error) {
      setError((all.error || delDia.error)!.message);
      return;
    }
    setError(null);
    setTotal(all.count ?? 0);
    setTotalDia(delDia.count ?? 0);
    setFilas((delDia.data as Registro[]) ?? []);
  }, [dia]);

  // Carga inicial y cuando cambia el día
  useEffect(() => { cargar(); }, [cargar]);

  // Tiempo real: solo este componente se actualiza, sin recargar la página
  useEffect(() => {
    const canal = supabase
      .channel("registros-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "registros" }, () => cargar())
      .subscribe((estado) => setVivo(estado === "SUBSCRIBED"));
    return () => { supabase.removeChannel(canal); };
  }, [cargar]);

  const fechaLarga = new Date(`${dia}T00:00:00`).toLocaleDateString("es", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  return (
    <section className="space-y-4" aria-live="polite">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-end gap-2">
          <label className="flex flex-col gap-1 text-sm text-muted-foreground">
            Día
            <Input type="date" value={dia} onChange={(e) => e.target.value && setDia(e.target.value)} />
          </label>
          <Button variant="outline" onClick={() => setDia(hoy())}>Hoy</Button>
        </div>
        <Badge>
          <span className={`h-1.5 w-1.5 rounded-full ${vivo ? "bg-primary" : "bg-muted-foreground"}`} />
          {vivo ? "En vivo" : "Conectando"}
        </Badge>
      </div>

      {error && (
        <p role="alert" className="rounded-md border border-border bg-muted p-3 text-sm">
          No se pudo leer la tabla: {error}. Revisa las keys del .env y que hayas ejecutado schema.sql.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Registros del día</CardTitle></CardHeader>
          <CardContent>
            <p className="tnum text-6xl font-semibold tracking-tight">{totalDia ?? "—"}</p>
            <p className="mt-1 text-sm capitalize text-muted-foreground">{fechaLarga}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Registros totales</CardTitle></CardHeader>
          <CardContent>
            <p className="tnum text-6xl font-semibold tracking-tight">{total ?? "—"}</p>
            <p className="mt-1 text-sm text-muted-foreground">Desde el primer registro</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Últimos registros del día (máx. 50)</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          {filas.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">No hay registros este día. Cambia la fecha o espera nuevos registros.</p>
          ) : (
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Hora</th>
                  <th className="py-2 pr-4 font-medium">Nombre</th>
                  <th className="py-2 pr-4 font-medium">Email</th>
                  <th className="py-2 font-medium">Fuente</th>
                </tr>
              </thead>
              <tbody>
                {filas.map((r) => (
                  <tr key={r.id} className="border-t border-border">
                    <td className="tnum py-2 pr-4">{new Date(r.created_at).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}</td>
                    <td className="py-2 pr-4">{r.nombre ?? "—"}</td>
                    <td className="py-2 pr-4">{r.email ?? "—"}</td>
                    <td className="py-2">{r.fuente ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
