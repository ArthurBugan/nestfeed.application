import { processColor, View } from 'react-native';
import {
  Button,
  Form,
  Host,
  HStack,
  Image,
  Picker,
  RNHostView,
  Section,
  Spacer,
  Text,
  TextField,
  Toggle,
  useNativeState,
} from '@expo/ui/swift-ui';
import {
  autocorrectionDisabled,
  font,
  foregroundStyle,
  lineLimit,
  pickerStyle,
  submitLabel,
  tag,
  textInputAutocapitalization,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { IconifyIcon } from '@/components/IconifyIcon';
import { useTheme } from '@/theme/ThemeProvider';
import { getThemeColor } from '@/theme/themeColors';
import { DESCRIPTION_MAX, GROUP_CATEGORIES, NAME_MAX } from './groupForm';
import type { GroupFormProps } from './GroupForm.types';

function toHex(color: string) {
  const n = processColor(color);
  if (typeof n !== 'number') return color;
  return `#${((n >>> 0) & 0xffffff).toString(16).padStart(6, '0')}`;
}

function Footer({ error, hint }: { error?: string; hint?: string }) {
  if (error) return <Text modifiers={[foregroundStyle('red')]}>{error}</Text>;
  if (hint) return <Text>{hint}</Text>;
  return null;
}

function PickerRow({ title, value, icon, label, onPress }: { title: string; value?: string; icon?: string; label: string; onPress: () => void }) {
  return (
    <Button onPress={onPress}>
      <HStack spacing={10}>
        <Text modifiers={[foregroundStyle(label)]}>{title}</Text>
        <Spacer />
        {icon ? (
          <RNHostView matchContents>
            <View>
              <IconifyIcon name={icon} size={value ? 22 : 26} />
            </View>
          </RNHostView>
        ) : null}
        {value ? <Text modifiers={[foregroundStyle('gray'), lineLimit(1)]}>{value}</Text> : null}
        <Image systemName="chevron.right" size={13} color="gray" />
      </HStack>
    </Button>
  );
}

export function GroupForm({ values, errors, onChange, parent, onPickIcon, onPickParent, autoFocusName }: GroupFormProps) {
  const { isDark } = useTheme();
  const name = useNativeState(values.name);
  const description = useNativeState(values.description ?? '');
  const accent = toHex(getThemeColor('accent', isDark));
  const label = isDark ? '#ffffff' : '#000000';
  const descriptionLength = values.description?.length ?? 0;

  return (
    <Host style={{ flex: 1 }} colorScheme={isDark ? 'dark' : 'light'}>
      <Form modifiers={[tint(accent)]}>
        <Section footer={<Footer error={errors.name} />}>
          <TextField
            text={name}
            placeholder="Name"
            maxLength={NAME_MAX}
            autoFocus={autoFocusName}
            onTextChange={(text) => onChange('name', text)}
            modifiers={[
              textInputAutocapitalization('words'),
              autocorrectionDisabled(),
              submitLabel('next'),
            ]}
          />
          <TextField
            text={description}
            placeholder="Description (optional)"
            axis="vertical"
            maxLength={DESCRIPTION_MAX}
            onTextChange={(text) => onChange('description', text)}
            modifiers={[lineLimit({ min: 2, max: 6 })]}
          />
        </Section>

        <Section
          title="Details"
          footer={
            <Footer
              error={errors.category ?? errors.description}
              hint={descriptionLength > 0 ? `${descriptionLength}/${DESCRIPTION_MAX} characters in description` : undefined}
            />
          }
        >
          <Picker
            label="Category"
            selection={values.category}
            onSelectionChange={(value: string) => onChange('category', value)}
            modifiers={[pickerStyle('menu')]}
          >
            {values.category ? null : <Text modifiers={[tag('')]}>Choose</Text>}
            {GROUP_CATEGORIES.map((c) => (
              <Text key={c} modifiers={[tag(c)]}>
                {c}
              </Text>
            ))}
          </Picker>
          <PickerRow title="Icon" icon={values.icon} label={label} onPress={onPickIcon} />
        </Section>

        <Section title="Organization" footer={<Footer hint="Subgroups are listed inside their parent group." />}>
          <PickerRow
            title="Parent Group"
            value={parent?.label ?? 'None'}
            icon={parent?.icon}
            label={label}
            onPress={onPickParent}
          />
        </Section>

        <Section footer={<Footer hint="Other people can find this group on the Group Shelf and copy it." />}>
          <Toggle
            label="Show on Group Shelf"
            isOn={values.enableGroupshelf}
            onIsOnChange={(on) => onChange('enableGroupshelf', on)}
          />
        </Section>

        {errors.icon ? (
          <Section>
            <Text modifiers={[foregroundStyle('red'), font({ textStyle: 'footnote' })]}>{errors.icon}</Text>
          </Section>
        ) : null}
      </Form>
    </Host>
  );
}

export default GroupForm;
