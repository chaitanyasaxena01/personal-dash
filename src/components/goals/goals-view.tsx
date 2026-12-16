"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Target, Trash2, Pencil } from "lucide-react";
import { useExpenseStore } from "@/store/useExpenseStore";
import {
  goalSchema,
  type GoalFormInput,
  type GoalSchema,
} from "@/lib/validations";
import { CURRENCIES } from "@/lib/constants";
import { formatCurrency } from "@/lib/currency";
import { getBudgetProgress } from "@/lib/utils-core";
import { formatDate } from "@/lib/utils";
import type { Goal } from "@/types/expense";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/components/ui/modal";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function GoalsView() {
  const goals = useExpenseStore((s) => s.goals);
  const expenses = useExpenseStore((s) => s.expenses);
  const baseCurrency = useExpenseStore((s) => s.settings.baseCurrency);
  const hydrated = useExpenseStore((s) => s.hydrated);
  const addGoal = useExpenseStore((s) => s.addGoal);
  const updateGoal = useExpenseStore((s) => s.updateGoal);
  const deleteGoal = useExpenseStore((s) => s.deleteGoal);
  const contributeToGoal = useExpenseStore((s) => s.contributeToGoal);
  const loadDemoData = useExpenseStore((s) => s.loadDemoData);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [contributeId, setContributeId] = useState<string | null>(null);
  const [contributeAmount, setContributeAmount] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<GoalFormInput, unknown, GoalSchema>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      name: "",
      targetAmount: "" as unknown as number,
      currentAmount: 0,
      currency: baseCurrency,
      deadline: "",
      notes: "",
    },
  });

  const openCreate = () => {
    setEditing(null);
    reset({
      name: "",
      targetAmount: "" as unknown as number,
      currentAmount: 0,
      currency: baseCurrency,
      deadline: "",
      notes: "",
    });
    setOpen(true);
  };

  const openEdit = (goal: Goal) => {
    setEditing(goal);
    reset({
      name: goal.name,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      currency: goal.currency,
      deadline: goal.deadline ?? "",
      notes: goal.notes ?? "",
      color: goal.color,
    });
    setOpen(true);
  };

  const onSubmit = (values: GoalSchema) => {
    if (editing) updateGoal(editing.id, values);
    else addGoal(values);
    setOpen(false);
    setEditing(null);
  };

  if (!hydrated) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-40 animate-pulse rounded-lg bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Goals & savings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track progress toward targets and contribute over time
          </p>
        </div>
        <div className="flex gap-2">
          {goals.length === 0 && expenses.length === 0 && (
            <Button variant="secondary" size="sm" onClick={loadDemoData}>
              Load demo data
            </Button>
          )}
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            New goal
          </Button>
        </div>
      </div>

      {goals.length === 0 ? (
        <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
            <Target className="h-7 w-7 text-muted-foreground" />
          </div>
          <h3 className="font-semibold">No goals yet</h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Create a savings goal — emergency fund, trip, gadget — and track
            contributions.
          </p>
          <Button className="mt-5" size="sm" onClick={openCreate}>
            Create first goal
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal) => {
            const pct = getBudgetProgress(
              goal.currentAmount,
              goal.targetAmount
            );
            const remaining = Math.max(
              0,
              goal.targetAmount - goal.currentAmount
            );
            return (
              <Card key={goal.id} className="overflow-hidden">
                <div
                  className="h-1.5 w-full"
                  style={{ backgroundColor: goal.color }}
                />
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{goal.name}</CardTitle>
                      <CardDescription>
                        {goal.deadline
                          ? `Due ${formatDate(goal.deadline)}`
                          : "No deadline"}
                      </CardDescription>
                    </div>
                    <div className="flex gap-0.5">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={() => openEdit(goal)}
                        aria-label="Edit goal"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive"
                        onClick={() => deleteGoal(goal.id)}
                        aria-label="Delete goal"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="tabular-nums font-semibold">
                      {formatCurrency(goal.currentAmount, goal.currency)}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      of {formatCurrency(goal.targetAmount, goal.currency)}
                    </span>
                  </div>
                  <div
                    className="h-2 w-full overflow-hidden rounded-full bg-secondary"
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${goal.name} progress`}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: goal.color,
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {pct}% complete · {formatCurrency(remaining, goal.currency)}{" "}
                    to go
                  </p>
                  {goal.notes && (
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {goal.notes}
                    </p>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setContributeId(goal.id);
                      setContributeAmount("");
                    }}
                  >
                    Add contribution
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit goal" : "New savings goal"}
        description="Set a target and track progress over time"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="goal-name">Name</Label>
            <Input id="goal-name" placeholder="Emergency fund" {...register("name")} />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="target">Target amount</Label>
              <Input
                id="target"
                type="number"
                step="0.01"
                {...register("targetAmount")}
              />
              {errors.targetAmount && (
                <p className="text-xs text-destructive">
                  {errors.targetAmount.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="current">Current amount</Label>
              <Input
                id="current"
                type="number"
                step="0.01"
                {...register("currentAmount")}
              />
              {errors.currentAmount && (
                <p className="text-xs text-destructive">
                  {errors.currentAmount.message}
                </p>
              )}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select id="currency" {...register("currency")}>
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="deadline">Deadline</Label>
              <Input id="deadline" type="date" {...register("deadline")} />
              {errors.deadline && (
                <p className="text-xs text-destructive">
                  {errors.deadline.message}
                </p>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="goal-notes">Notes</Label>
            <Textarea id="goal-notes" rows={2} {...register("notes")} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {editing ? "Save" : "Create goal"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!contributeId}
        onClose={() => setContributeId(null)}
        title="Add contribution"
        description="Increase progress toward this goal"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="contrib">Amount</Label>
            <Input
              id="contrib"
              type="number"
              step="0.01"
              min="0"
              value={contributeAmount}
              onChange={(e) => setContributeAmount(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setContributeId(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!contributeId) return;
                const n = Number(contributeAmount);
                if (!n || n <= 0) return;
                contributeToGoal(contributeId, n);
                setContributeId(null);
              }}
            >
              Add
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
