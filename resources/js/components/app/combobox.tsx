import { Check, ChevronsUpDown, Package } from 'lucide-react';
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

export interface ComboOption {
    value: string;
    label: string;
    description?: string;
    image?: string | null; // storage path, shown when withImage is true
    disabled?: boolean;
}

interface Props {
    options: ComboOption[];
    value: string;
    onSelect: (value: string) => void;
    placeholder: string;
    searchPlaceholder?: string;
    emptyText?: string;
    withImage?: boolean;
}

export default function Combobox({
    options,
    value,
    onSelect,
    placeholder,
    searchPlaceholder = 'Search...',
    emptyText = 'Nothing found.',
    withImage = false,
}: Props) {
    const [open, setOpen] = useState(false);
    const selected = options.find((o) => o.value === value);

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
                    <span
                        className={`truncate ${selected ? '' : 'text-muted-foreground'}`}
                    >
                        {selected ? selected.label : placeholder}
                    </span>
                    <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>

            <PopoverContent
                className="w-[var(--radix-popover-trigger-width)] p-0"
                align="start"
            >
                <Command>
                    <CommandInput placeholder={searchPlaceholder} />
                    <CommandList>
                        <CommandEmpty>{emptyText}</CommandEmpty>
                        <CommandGroup>
                            {options.map((o) => (
                                <CommandItem
                                    key={o.value}
                                    value={`${o.label} ${o.description ?? ''}`}
                                    disabled={o.disabled}
                                    onSelect={() => {
                                        onSelect(o.value);
                                        setOpen(false);
                                    }}
                                >
                                    {withImage &&
                                        (o.image ? (
                                            <img
                                                src={`/storage/${o.image}`}
                                                alt=""
                                                className="mr-2 size-8 rounded border object-cover"
                                            />
                                        ) : (
                                            <div className="mr-2 flex size-8 items-center justify-center rounded border bg-muted">
                                                <Package className="size-4 text-muted-foreground" />
                                            </div>
                                        ))}
                                    <div className="flex-1 truncate">
                                        <div className="truncate">
                                            {o.label}
                                        </div>
                                        {o.description && (
                                            <div className="truncate text-xs text-muted-foreground">
                                                {o.description}
                                            </div>
                                        )}
                                    </div>
                                    <Check
                                        className={`ml-2 size-4 ${value === o.value ? 'opacity-100' : 'opacity-0'}`}
                                    />
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
