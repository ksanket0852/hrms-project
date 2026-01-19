import { useState, useEffect } from "react";
import axios from "axios";

interface Reminder {
    id: string;
    title: string;
    dueDate: string;
    daysRemaining: number;
    status: "Upcoming" | "Due Today" | "Overdue";
    originalStatus: string;
    priority: string;
}

// Import useAuth to listen for login/logout changes
import { useAuth } from "../pages/AuthContext";

export const useReminders = () => {
    const [reminders, setReminders] = useState<Reminder[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { user } = useAuth(); // Hook into auth state

    const fetchReminders = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token || !user) {
                // If no token or user, we can't fetch. Just clear reminders.
                setReminders([]);
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/reminders`, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true // Important for cookies
            });
            setReminders(response.data);
        } catch (error) {
            console.error("Failed to fetch reminders", error);
            setReminders([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        // Only fetch if user is authenticated
        if (user) {
            fetchReminders();
        }

        // Optional: Poll every 5 minutes (only when logged in)
        const interval = user ? setInterval(fetchReminders, 5 * 60 * 1000) : undefined;
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [user]); // Re-run when user changes (e.g. login/logout)

    const dismissReminder = async (taskId: string) => {
        try {
            const token = localStorage.getItem("token");
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/reminders/dismiss`, { taskId }, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            // Optimistic update
            setReminders((prev) => prev.filter((r) => r.id !== taskId));
        } catch (error) {
            console.error("Failed to dismiss reminder", error);
        }
    };

    const snoozeReminder = async (taskId: string, hours: number) => {
        try {
            const token = localStorage.getItem("token");
            await axios.post(`${import.meta.env.VITE_API_BASE_URL}/reminders/snooze`, { taskId, snoozeHours: hours }, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            // Optimistic update
            setReminders((prev) => prev.filter((r) => r.id !== taskId));
        } catch (error) {
            console.error("Failed to snooze reminder", error);
        }
    };

    return {
        reminders,
        isLoading,
        refreshReminders: fetchReminders,
        dismissReminder,
        snoozeReminder
    };
};
