"use client";

import clsx from "clsx";
import { Check, Loader } from "lucide-react";
import { useRef, useState } from "react";
import {
  type FieldPath,
  type FieldValues,
  useFormContext,
} from "react-hook-form";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/shared/ui/command";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import { Popover, PopoverAnchor, PopoverContent } from "@/shared/ui/popover";

type ListItem = {
  id: string | number;
  name: string;
  description?: string;
  hint?: string;
  isHintAccent?: boolean;
  image: string;
};

export interface IFormCommandBoxProps<T extends FieldValues> {
  name: FieldPath<T>;
  items?: ListItem[];
  label: string;
  onSearchChange?: (val: string) => void;
  placeholder: string;
  isLoading: boolean;
}

/**
 * A search field that is always visible: type, and the results open in a
 * popover over the form, so the form keeps its height. The picked item's
 * name stays in the input.
 */
const FormCommandBox = <T extends FieldValues>({
  name,
  items,
  label,
  onSearchChange,
  placeholder,
  isLoading,
}: IFormCommandBoxProps<T>) => {
  const {
    control,
    getValues,
    formState: { errors },
  } = useFormContext();

  const haveError = !!errors[name];

  const anchorRef = useRef<HTMLDivElement>(null);
  // a title picked before the form opened shows its name
  const [inputValue, setInputValue] = useState<string>(
    () => getValues(name)?.name ?? ""
  );
  const [isListOpen, setIsListOpen] = useState(false);

  const handleInputChange = (val: string) => {
    setInputValue(val);
    setIsListOpen(true);
    onSearchChange?.(val);
  };

  const query = inputValue.trim();
  const hasItems = Array.isArray(items) && items.length > 0;

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col">
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Command
              className="h-auto overflow-visible bg-transparent"
              onKeyDown={(event) => {
                if (event.key === "Escape" && isListOpen) {
                  event.stopPropagation();
                  setIsListOpen(false);
                }
              }}
              shouldFilter={false}
            >
              <Popover
                onOpenChange={setIsListOpen}
                open={isListOpen && !!query}
              >
                <PopoverAnchor asChild>
                  <div
                    className={clsx(
                      "rounded-md border [&_[cmdk-input-wrapper]]:border-b-0",
                      { "border-red-500": haveError }
                    )}
                    ref={anchorRef}
                  >
                    <CommandInput
                      aria-required
                      autoFocus
                      className="h-10"
                      onBlur={() => setIsListOpen(false)}
                      onFocus={() => {
                        if (query && inputValue !== field.value?.name) {
                          setIsListOpen(true);
                        }
                      }}
                      onValueChange={handleInputChange}
                      placeholder={placeholder}
                      value={inputValue}
                    />
                  </div>
                </PopoverAnchor>
                <PopoverContent
                  align="start"
                  className="p-0"
                  onInteractOutside={(event) => {
                    if (
                      anchorRef.current?.contains(event.target as Node | null)
                    ) {
                      event.preventDefault();
                    }
                  }}
                  onMouseDown={(event) => event.preventDefault()}
                  onOpenAutoFocus={(event) => event.preventDefault()}
                  style={{ width: "var(--radix-popper-anchor-width)" }}
                >
                  <CommandList>
                    {isLoading && !hasItems && (
                      <div className="flex items-center justify-center py-3">
                        <Loader className="animate-spin" size={18} />
                      </div>
                    )}
                    {!isLoading && !hasItems && (
                      <div className="text-muted-foreground py-3 text-center text-sm">
                        Нічого не знайдено.
                      </div>
                    )}
                    {hasItems && (
                      <CommandGroup>
                        {items.map((item) => (
                          <CommandItem
                            className="gap-3"
                            key={item.id}
                            onSelect={() => {
                              field.onChange(item);
                              setInputValue(item.name);
                              setIsListOpen(false);
                            }}
                            value={String(item.id)}
                          >
                            {item.image ? (
                              // biome-ignore lint/performance/noImgElement: remote AniList cover thumbnail
                              <img
                                alt=""
                                className="h-12 w-8 shrink-0 rounded-sm object-cover"
                                loading="lazy"
                                src={item.image}
                              />
                            ) : (
                              <span className="bg-muted h-12 w-8 shrink-0 rounded-sm" />
                            )}
                            <span
                              className="flex min-w-0 flex-1 flex-col gap-0.5"
                              title={item.name}
                            >
                              <span className="line-clamp-2 leading-snug">
                                {item.name}
                              </span>
                              {item.description && (
                                <span className="text-muted-foreground truncate text-xs">
                                  {item.description}
                                </span>
                              )}
                              {item.hint && (
                                <span
                                  className={clsx("truncate text-xs", {
                                    "text-primary font-medium":
                                      item.isHintAccent,
                                    "text-muted-foreground": !item.isHintAccent,
                                  })}
                                >
                                  {item.hint}
                                </span>
                              )}
                            </span>
                            <Check
                              className={clsx("shrink-0 opacity-0", {
                                "opacity-100": item.id === field.value?.id,
                              })}
                              size={16}
                            />
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    )}
                  </CommandList>
                </PopoverContent>
              </Popover>
            </Command>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
      rules={{ required: true }}
    />
  );
};

export { FormCommandBox };
