import {
  Box,
  Flex,
  Select,
  Input,
  Text,
  VStack,
  HStack,
  Button
} from '@chakra-ui/react';
import { useState } from 'react';
import { TEAM_COLORS } from '../constants';

interface TeamColorSelectorProps {
  value: string;
  onChange: (color: string) => void;
  teamLabel: string;
}

export function TeamColorSelector({ value, onChange, teamLabel }: TeamColorSelectorProps) {
  const [showCustom, setShowCustom] = useState(false);
  
  const isCustom = !TEAM_COLORS.some(c => c.hex === value);
  const selectedColor = TEAM_COLORS.find(c => c.hex === value);

  return (
    <VStack align="stretch" spacing={2}>
      <Flex gap={2} align="center">
        {/* Aperçu couleur actuelle */}
        <Box
          w="40px"
          h="40px"
          bg={value}
          borderRadius="md"
          border="2px solid #e0e0e0"
          title={value}
          flexShrink={0}
        />
        
        {/* Dropdown couleurs prédéfinies */}
        <Select
          value={selectedColor?.hex || 'custom'}
          onChange={(e) => {
            if (e.target.value === 'custom') {
              setShowCustom(true);
            } else {
              onChange(e.target.value);
              setShowCustom(false);
            }
          }}
          bg="white"
          color="#1a1a1a"
          fontSize="sm"
          flex={1}
        >
          {TEAM_COLORS.map((color) => (
            <option key={color.hex} value={color.hex}>
              {color.name}
            </option>
          ))}
          <option value="custom">─ Personnalisée</option>
        </Select>
      </Flex>

      {/* Affichage code hex */}
      <Text fontSize="xs" color="#666">{value}</Text>

      {/* Formulaire personnalisé */}
      {showCustom && (
        <Box p={3} bg="#f5f5f5" borderRadius="md" border="1px solid #ddd">
          <VStack align="stretch" spacing={2}>
            <Text fontSize="xs" fontWeight="500">Choisir une couleur personnalisée :</Text>
            <Flex gap={2} align="flex-start">
              <Input
                type="color"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                w="60px"
                h="50px"
                cursor="pointer"
                p={1}
                borderRadius="md"
                flexShrink={0}
              />
              <Input
                type="text"
                value={value}
                onChange={(e) => {
                  if (e.target.value.startsWith('#') && e.target.value.length <= 7) {
                    onChange(e.target.value);
                  }
                }}
                placeholder="#000000"
                size="sm"
                fontFamily="monospace"
              />
            </Flex>
            <Button
              size="xs"
              variant="outline"
              onClick={() => setShowCustom(false)}
            >
              Fermer
            </Button>
          </VStack>
        </Box>
      )}
    </VStack>
  );
}
