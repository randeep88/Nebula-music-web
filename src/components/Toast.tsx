import { useToast } from "panelui-web"

export type ToastVariant =
  "default" | "info" | "success" | "warning" | "destructive"

type AppToastProps = {
  message: string
  variant?: ToastVariant
  description?: string
}

const AppToast = () => {
  const toast = useToast()

  const showToast = ({
    message,
    variant = "default",
    description,
  }: AppToastProps) => {
    toast.add({
      title: message,
      description,
      type: variant,
    })
  }

  return { showToast }
}

export default AppToast
