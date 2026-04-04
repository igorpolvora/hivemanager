import * as React from "react";

interface SelectProps {
  children: React.ReactNode;
  value?: string;
  onValueChange?: (value: string) => void;
}

interface SelectItemProps {
  value: string;
  children: React.ReactNode;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ children, value, onValueChange, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      onValueChange?.(e.target.value);
    };

    return (
      <select
        ref={ref}
        value={value}
        onChange={handleChange}
        className="h-12 w-full rounded-xl border border-slate-200 bg-transparent px-4 text-sm text-slate-950 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-100"
        {...props}
      >
        <option value="" disabled>
          Selecione...
        </option>
        {React.Children.map(children, (child) => {
          if (React.isValidElement(child) && child.type === SelectItem) {
            const itemProps = child.props as SelectItemProps;
            return (
              <option key={itemProps.value} value={itemProps.value}>
                {itemProps.children}
              </option>
            );
          }
          return null;
        })}
      </select>
    );
  }
);
Select.displayName = "Select";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const SelectItem = ({ value, children }: SelectItemProps) => null;
SelectItem.displayName = "SelectItem";