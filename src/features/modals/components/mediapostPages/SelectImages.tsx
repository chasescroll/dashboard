'use client';
import CustomText from '@/components/shared/general/Text';
import { Button,HStack,VStack } from '@chakra-ui/react';
import { useColorMode } from '@/lib/chakraCompat';
import React from 'react';
import useCustomTheme from "@/hooks/useTheme";
import { Video,Gallery } from 'iconsax-react';

function SelectImages({setImage}: {
    setImage: (files: FileList, go?: boolean) => void,
}) {
    const [over, setOver] = React.useState(false);
    const inputRef = React.useRef<HTMLInputElement | undefined>(undefined);

    const {
        bodyTextColor,
        primaryColor,
        secondaryBackgroundColor,
        mainBackgroundColor,
        borderColor,
    } = useCustomTheme();
    const { colorMode, toggleColorMode } = useColorMode();

    const handlePick = React.useCallback((data: FileList) => {
        setImage(data, true);
    }, [setImage]);
  return (
    <VStack width='378px' height='295px' bg={over ? '#77e5778c':mainBackgroundColor} borderWidth={over ? 2:0} borderColor={'grey'} borderStyle={'dashed'} justifyContent={'center'} onDragOver={() => setOver(true)} onDragLeave={() => setOver(false)} onDrop={(e) => console.log(e.target)}>
        <input hidden type='file' accept="image/*, video/*" ref={inputRef as any} onChange={(e) => handlePick(e.target.files as FileList)} />
        <HStack justifyContent={'center'}>
            <Gallery size={25} color={bodyTextColor} />
            <Video size={25} color={bodyTextColor} />
        </HStack>
        <CustomText fontFamily={'Satoshi-Regular'} width='50%' textAlign={'center'} fontSize={'md'} color={bodyTextColor}>You can drag your
            pictures and video here </CustomText>
        <Button onClick={() => inputRef.current?.click()} variant={'solid'} width='80%' height='50px' bg='brand.chasescrollButtonBlue' color={bodyTextColor} loading={false} borderRadius={'10px'} colorScheme={'blue'} >
            Select Image or Video
        </Button>
    </VStack>
  )
}

export default SelectImages