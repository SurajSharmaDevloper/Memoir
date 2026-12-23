import Button from "@/components/atoms/Button/Button";
import { Plus, ArrowRight } from "@phosphor-icons/react";

function App() {
  return (
    <div
      style={{
        padding: "30px",
        display: "flex",
        gap: "12px",
        flexWrap: "wrap",
      }}
    >
      <Button leftIcon={<Plus size={18} weight="duotone" />}>
        Create Note
      </Button>

      <Button variant="secondary">Cancel</Button>

      <Button variant="outline" rightIcon={<ArrowRight size={18} />}>
        Continue
      </Button>

      <Button variant="ghost">Learn More</Button>

      <Button variant="danger">Delete</Button>

      <Button loading>Saving</Button>
    </div>
  );
}

export default App;
