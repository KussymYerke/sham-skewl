// src/pages/RoleSelectPage.tsx
import React, { useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import type { UserRole } from "../types/auth";
import { ROLE_LABELS } from "../types/auth";
import { STUDENTS } from "../data/students";

const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  deputy:
    "Полная школьная аналитика, контроль рисков, действия и постановка на сопровождение.",
  teacher:
    "Краткая аналитика, оценки, посещаемость и риски. (Демо: видит общую картину)",
  class_teacher:
    "Видит только свой класс: проблемных учеников, посещаемость, риски и действия завуча.",
  psychologist:
    "Психологические сигналы, наблюдения и направления от завуча.",
};

type Step = "role" | "class";

export const RoleSelectPage: React.FC = () => {
  const { setAuth } = useAuth();

  const [step, setStep] = useState<Step>("role");
  const [pendingRole, setPendingRole] = useState<UserRole | null>(null);

  const classOptions = useMemo(() => {
    const set = new Set(STUDENTS.map((s) => s.className));
    return Array.from(set).sort((a, b) => {
      const na = parseInt(a, 10);
      const nb = parseInt(b, 10);
      if (na !== nb) return na - nb;
      return a.localeCompare(b);
    });
  }, []);

  const handleSelectRole = (role: UserRole) => {
    if (role === "class_teacher") {
      setPendingRole(role);
      setStep("class");
      return;
    }

    setAuth({ role, className: null });
  };

  const handleSelectClass = (className: string) => {
    setAuth({ role: "class_teacher", className });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-50">
      <div className="max-w-5xl w-full px-4 py-10">
        <div className="ui-panel p-6 md:p-8">
          {step === "role" ? (
            <>
              <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-center">
                Выберите тип аккаунта
              </h1>
              <p className="text-sm text-slate-400 text-center mt-2 mb-8">
                Роль влияет на то, какие разделы доступны и какие данные видны.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {(
                  ["deputy", "class_teacher", "teacher", "psychologist"] as UserRole[]
                ).map((role) => (
                  <button
                    key={role}
                    onClick={() => handleSelectRole(role)}
                    className="group ui-panel-hover p-4 text-left hover:-translate-y-1 transition transform"
                  >
                    <h2 className="text-base font-semibold text-slate-50 mb-1">
                      {ROLE_LABELS[role]}
                    </h2>
                    <p className="text-xs text-slate-400">
                      {ROLE_DESCRIPTIONS[role]}
                    </p>
                    <div className="mt-4 text-xs text-primary-300 group-hover:text-primary-200">
                      Продолжить →
                    </div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 mb-6">
                <div>
                  <h1 className="text-xl md:text-2xl font-semibold">Выберите класс</h1>
                  <p className="text-sm text-slate-400">
                    Для роли «Классный руководитель» доступ ограничивается выбранным классом.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setStep("role");
                    setPendingRole(null);
                  }}
                  className="ui-btn-secondary rounded-full px-3 py-1.5 text-xs"
                >
                  Назад
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {classOptions.map((cls) => (
                  <button
                    key={cls}
                    onClick={() => handleSelectClass(cls)}
                    className="ui-btn-secondary rounded-full px-4 py-2 text-sm hover:ui-btn-primary"
                  >
                    {cls}
                  </button>
                ))}
              </div>

              <div className="mt-6 text-xs text-slate-500">
                Выбранная роль: {pendingRole ? ROLE_LABELS[pendingRole] : "—"}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
