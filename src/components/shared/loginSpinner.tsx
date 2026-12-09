"use client"
import { useColorMode } from "@/lib/chakraCompat";
// import { useRouter, useSearchParams } from "next/navigation";
import { useEffect,useState } from "react";
import Cookies from "js-cookie";
import useCustomTheme from "@/hooks/useTheme";
import { useRouter,useSearchParams } from "next/navigation";


export default function LogInSpinner() {


    const query = useSearchParams();
    const token = query?.get('token');
    const theme = query?.get('theme');

    const router = useRouter()
    const { primaryColor, } = useCustomTheme()
    const { setColorMode } = useColorMode();

    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (typeof token === "string") {
            setOpen(true)
            // Store token in cookie
            Cookies.set("chase_token", token, {
                path: "/",
                secure: true,
                sameSite: "Lax",
            });


            // Optional: remove token from URL
            // window.history.replaceState(null, "/", window.location.pathname);

        }

        if (theme === "light" || theme === "dark") {
            setColorMode(theme)
        }

        const timer = setTimeout(() => {
            setOpen(false)
            const url = new URL(window.location.href);
            url.searchParams.delete("token");
            // url.searchParams.delete("theme");
            window.history.replaceState(null, "", url.toString());

            router.replace(url + "")
            router.refresh()

        }, 1000);

        return () => clearTimeout(timer);
    }, [token, theme]);

    const click = () => {

    }

    return (
        <>
            {/* <ModalLayout open={open} close={click} >
                <Flex w={"full"} h={"50vh"} justifyContent={"center"} alignItems={"center"}  >
                    <MutatingDots
                        visible={true}
                        height="100"
                        width="100"
                        color={primaryColor}
                        secondaryColor={primaryColor}
                        radius="12.5"
                        ariaLabel="mutating-dots-loading"
                        wrapperStyle={{}}
                        wrapperClass=""
                    />
                </Flex>
            </ModalLayout> */}
        </>
    )
}