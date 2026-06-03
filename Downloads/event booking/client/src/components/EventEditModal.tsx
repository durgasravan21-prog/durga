import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface EventEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  event?: {
    id: number;
    name: string;
    venue: string;
    date: Date;
    startTime: string;
    endTime: string;
    capacity: number;
    genre?: string;
    description?: string;
    status?: string;
  };
  onSave: (data: any) => Promise<void>;
}

export function EventEditModal({ isOpen, onClose, event, onSave }: EventEditModalProps) {
  const [formData, setFormData] = useState({
    name: event?.name || "",
    venue: event?.venue || "",
    date: event?.date ? new Date(event.date).toISOString().split("T")[0] : "",
    startTime: event?.startTime || "",
    endTime: event?.endTime || "",
    capacity: event?.capacity || 0,
    genre: event?.genre || "",
    description: event?.description || "",
    status: event?.status || "draft",
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "capacity" ? parseInt(value) || 0 : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.venue || !formData.date) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    try {
      await onSave(formData);
      toast.success("Event updated successfully!");
      onClose();
    } catch (error: any) {
      toast.error(error.message || "Failed to update event");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-black border-purple-500/30 max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-white">Edit Event</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Event Name *</label>
              <Input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Event name"
                className="bg-purple-900/20 border-purple-500/30 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Venue *</label>
              <Input
                name="venue"
                value={formData.venue}
                onChange={handleChange}
                placeholder="Venue"
                className="bg-purple-900/20 border-purple-500/30 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Date *</label>
              <Input
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                className="bg-purple-900/20 border-purple-500/30 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Genre</label>
              <Input
                name="genre"
                value={formData.genre}
                onChange={handleChange}
                placeholder="Genre"
                className="bg-purple-900/20 border-purple-500/30 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Start Time</label>
              <Input
                name="startTime"
                type="time"
                value={formData.startTime}
                onChange={handleChange}
                className="bg-purple-900/20 border-purple-500/30 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">End Time</label>
              <Input
                name="endTime"
                type="time"
                value={formData.endTime}
                onChange={handleChange}
                className="bg-purple-900/20 border-purple-500/30 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Capacity</label>
              <Input
                name="capacity"
                type="number"
                value={formData.capacity}
                onChange={handleChange}
                placeholder="0"
                className="bg-purple-900/20 border-purple-500/30 text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full bg-purple-900/20 border border-purple-500/30 text-white rounded-md px-3 py-2"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
            <Textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Event description"
              className="bg-purple-900/20 border-purple-500/30 text-white"
              rows={4}
            />
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button
              type="button"
              onClick={onClose}
              className="btn-neon-outline"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="btn-neon flex items-center gap-2"
              disabled={isLoading}
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
