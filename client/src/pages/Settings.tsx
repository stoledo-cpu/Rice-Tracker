import { Sidebar } from "@/components/Sidebar";
import { useSetting, useUpdateSetting } from "@/hooks/use-settings";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Save } from "lucide-react";

export default function Settings() {
  const { data: initialBudget, isLoading } = useSetting("initial_budget");
  const { mutate: updateSetting, isPending } = useUpdateSetting();

  const { register, handleSubmit, setValue } = useForm({
    defaultValues: {
      budget: ""
    }
  });

  useEffect(() => {
    if (initialBudget) {
      setValue("budget", initialBudget.value);
    }
  }, [initialBudget, setValue]);

  const onSubmit = (data: { budget: string }) => {
    updateSetting({ key: "initial_budget", value: data.budget });
  };

  if (isLoading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <div className="flex min-h-screen bg-slate-50/50">
      <Sidebar />
      <main className="flex-1 p-8">
        <header className="mb-8">
          <h2 className="text-3xl font-display font-bold text-slate-900">Settings</h2>
          <p className="text-muted-foreground mt-1">Manage system preferences</p>
        </header>

        <div className="max-w-xl">
          <Card className="shadow-sm border-border">
            <CardHeader>
              <CardTitle>Financial Settings</CardTitle>
              <CardDescription>
                Set the initial capital for the business. This is used to calculate cash on hand.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    Initial Budget (Puhunan)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400">₱</span>
                    <Input 
                      {...register("budget")} 
                      className="pl-8 font-mono text-lg h-11" 
                      placeholder="0.00"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Current Value: ₱{Number(initialBudget?.value || 0).toLocaleString()}
                  </p>
                </div>

                <Button type="submit" disabled={isPending} className="w-full">
                  {isPending ? "Saving..." : (
                    <>
                      <Save className="w-4 h-4 mr-2" /> Save Changes
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
