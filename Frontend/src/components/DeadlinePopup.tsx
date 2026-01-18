import React, { useState } from "react";
import { useReminders } from "../hooks/useReminders";
import { useAuth } from "../pages/AuthContext";
import { X, Clock, Calendar, AlertTriangle, CheckCircle, Bell } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "./ui/dialog";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Card, CardContent } from "./ui/card";
import { cn } from "@/lib/utils";

const DeadlinePopup: React.FC = () => {
    const { reminders, isLoading, dismissReminder, snoozeReminder, refreshReminders } = useReminders();
    const { user, loading: authLoading } = useAuth();
    const [isOpen, setIsOpen] = useState(true);
    const [snoozeTime, setSnoozeTime] = useState("24");

    // Only show if there are reminders and the modal is effectively "open" state internally
    // (though controlled by reminders length mostly)
    const hasReminders = reminders.length > 0;

    // Don't show anything while auth is loading or if user is not authenticated
    if (authLoading || !user) return null;
    if (isLoading) return null; // Don't show anything while loading
    if (!hasReminders) return null; // Don't show if no reminders

    // We keep the dialog open if there are reminders. 
    // User can close it, but maybe we want it persistent until dismissed or snoozed?
    // Let's allow closing which just hides it for this session (or until refresh).
    // But purely based on requirements: "Show a modal popup when an employee logs in"

    const handleDismiss = async (taskId: string) => {
        await dismissReminder(taskId);
    };

    const handleSnooze = async (taskId: string) => {
        await snoozeReminder(taskId, parseInt(snoozeTime));
    };

    const handleViewTask = (taskId: string) => {
        // Navigate to task details - assuming route /tasks/:id or similar.
        // Since we don't know the exact route, we might just close or console log for now
        // or use window.location if router is not available here (but it should be).
        // For now, let's just log.
        console.log("View task", taskId);
        setIsOpen(false);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "Overdue": return "text-red-600 bg-red-100 border-red-200";
            case "Due Today": return "text-orange-600 bg-orange-100 border-orange-200";
            default: return "text-blue-600 bg-blue-100 border-blue-200";
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-md md:max-w-lg lg:max-w-xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-center gap-2">
                        <Bell className="h-5 w-5 text-primary" />
                        <DialogTitle>Dealine Reminders</DialogTitle>
                    </div>
                    <DialogDescription>
                        You have {reminders.length} upcoming or overdue task{reminders.length > 1 ? "s" : ""}.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-4 py-4">
                    {reminders.map((task) => (
                        <Card key={task.id} className="border-l-4 shadow-sm" style={{ borderLeftColor: task.status === 'Overdue' ? '#dc2626' : task.status === 'Due Today' ? '#ea580c' : '#2563eb' }}>
                            <CardContent className="p-4">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-semibold text-lg line-clamp-1">{task.title}</h4>
                                    <span className={cn("text-xs px-2 py-1 rounded-full border font-medium", getStatusColor(task.status))}>
                                        {task.status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mb-4">
                                    <div className="flex items-center gap-1">
                                        <Calendar className="h-4 w-4" />
                                        <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Clock className="h-4 w-4" />
                                        <span>{task.daysRemaining} days left</span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2 justify-end mt-2 pt-2 border-t">
                                    <div className="flex items-center gap-2 mr-auto">
                                        <Select value={snoozeTime} onValueChange={setSnoozeTime}>
                                            <SelectTrigger className="h-8 w-[110px] text-xs">
                                                <SelectValue placeholder="Snooze" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">1 Hour</SelectItem>
                                                <SelectItem value="4">4 Hours</SelectItem>
                                                <SelectItem value="24">Tomorrow</SelectItem>
                                                <SelectItem value="48">2 Days</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Button variant="outline" size="sm" className="h-8" onClick={() => handleSnooze(task.id)}>
                                            Snooze
                                        </Button>
                                    </div>

                                    <Button variant="ghost" size="sm" className="h-8 text-muted-foreground" onClick={() => handleDismiss(task.id)}>
                                        Dismiss
                                    </Button>
                                    <Button size="sm" className="h-8" onClick={() => handleViewTask(task.id)}>
                                        View Task
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <DialogFooter className="sm:justify-between">
                    <Button variant="secondary" onClick={() => setIsOpen(false)}>
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default DeadlinePopup;
