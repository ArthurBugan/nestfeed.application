import { ScrollView, Text, View } from 'react-native';
import { Input } from '@/components/Input';
import { Select } from '@/components/Select';
import { IconifyIcon } from '@/components/IconifyIcon';
import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { DESCRIPTION_MAX, GROUP_CATEGORIES } from './groupForm';
import type { GroupFormProps } from './GroupForm.types';

const categoryOptions = GROUP_CATEGORIES.map((c) => ({ value: c, label: c }));

function SectionLabel({ children }: { children: string }) {
  return (
    <Text className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 mt-6 px-1">
      {children}
    </Text>
  );
}

function Hint({ children }: { children: string }) {
  return <Text className="text-xs text-muted mt-2 px-1">{children}</Text>;
}

export function GroupForm({ values, errors, onChange, parent, onPickIcon, onPickParent }: GroupFormProps) {
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="px-5 pb-10"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets
    >
      <Card className="mt-4">
        <Input
          label="Name"
          value={values.name}
          onChangeText={(text) => onChange('name', text)}
          placeholder="My group"
          autoCapitalize="words"
          autoCorrect={false}
          error={errors.name}
        />
        <Input
          label="Description"
          value={values.description ?? ''}
          onChangeText={(text) => onChange('description', text)}
          placeholder="What's this group about? (optional)"
          multiline
          numberOfLines={3}
          error={errors.description}
        />
        {values.description ? (
          <Text className="text-xs text-muted text-right">
            {values.description.length}/{DESCRIPTION_MAX}
          </Text>
        ) : null}
      </Card>

      <SectionLabel>Details</SectionLabel>
      <Card>
        <Select
          label="Category"
          value={values.category}
          onChange={(value) => onChange('category', value)}
          options={categoryOptions}
          placeholder="Choose a category"
          error={errors.category}
        />
      </Card>
      <ListRow
        className="mt-2"
        leading={
          <View className="w-11 h-11 rounded-lg items-center justify-center bg-default">
            <IconifyIcon name={values.icon} size={24} />
          </View>
        }
        title="Icon"
        subtitle={errors.icon}
        onPress={onPickIcon}
        accessibilityLabel="Choose icon"
      />

      <SectionLabel>Organization</SectionLabel>
      <ListRow
        leading={
          <View className="w-11 h-11 rounded-lg items-center justify-center bg-default">
            <IconifyIcon name={parent?.icon || 'lucide:folder-tree'} size={parent?.icon ? 24 : 20} />
          </View>
        }
        title="Parent Group"
        subtitle={parent?.label ?? 'None'}
        onPress={onPickParent}
        accessibilityLabel="Choose parent group"
      />
      <Hint>Subgroups are listed inside their parent group.</Hint>

      <View className="mt-6">
        <ListRow
          icon="lucide:library"
          title="Show on Group Shelf"
          chevron={false}
          switchValue={values.enableGroupshelf}
          onSwitchChange={(on) => onChange('enableGroupshelf', on)}
          accessibilityLabel="Show on Group Shelf"
        />
      </View>
      <Hint>Other people can find this group on the Group Shelf and copy it.</Hint>
    </ScrollView>
  );
}

export default GroupForm;
