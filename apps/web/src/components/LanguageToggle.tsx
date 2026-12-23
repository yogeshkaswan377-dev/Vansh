import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LanguageToggle() {
    const { i18n } = useTranslation();
    const current = i18n.language.startsWith("hi") ? "hi" : "en";

    const toggle = () => {
        const next = current === "hi" ? "en" : "hi";
        void i18n.changeLanguage(next);
    };

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={toggle}
            title={current === "hi" ? "Switch to English" : "हिंदी में बदलें"}
        >
            <Globe className="w-4 h-4 mr-1" />
            {current === "hi" ? "EN" : "हि"}
        </Button>
    );
}