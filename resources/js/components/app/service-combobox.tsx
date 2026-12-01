import { Check, ChevronsUpDown } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';

interface Service {
    id: number;
    name: string;
    price: number | string;
}

interface Props {
    services: Service[];
    value: string;
    onChange: (value: string) => void;
}

export default function ServiceCombobox({ services, value, onChange }: Props) {
    const [open, setOpen] = useState(false);
    const selected = services.find((s) => String(s.id) === value);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between font-normal"
                >
                    <span className="truncate">
                        {selected
                            ? `${selected.name} - $${Number(selected.price).toFixed(2)}`
                            : 'Select service'}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>

            <PopoverContent
                className="w-[var(--radix-popover-trigger-width)] p-0"
                align="start"
            >
                <Command>
                    <CommandInput placeholder="Search service..." />
                    <CommandList>
                        <CommandEmpty>No service found.</CommandEmpty>
                        <CommandGroup>
                            {services.map((s) => (
                                <CommandItem
                                    key={s.id}
                                    value={s.name}
                                    onSelect={() => {
                                        onChange(String(s.id));
                                        setOpen(false);
                                    }}
                                >
                                    <Check
                                        className={`mr-2 h-4 w-4 ${
                                            value === String(s.id)
                                                ? 'opacity-100'
                                                : 'opacity-0'
                                        }`}
                                    />
                                    <span className="flex-1">{s.name}</span>
                                    <span className="text-xs text-muted-foreground">
                                        ${Number(s.price).toFixed(2)}
                                    </span>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
