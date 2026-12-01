import { Search } from "lucide-react";
import Input from "../ui/Input";

export default function ConversationSearch({ value, onChange }: {
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <Input
            label="Search conversations"
            hideLabel
            type="search"
            placeholder="Search conversations"
            leadingIcon={<Search size={16} />}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="h-10 bg-background"
        />
    );
}
