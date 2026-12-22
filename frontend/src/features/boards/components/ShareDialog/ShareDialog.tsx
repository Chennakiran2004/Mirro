import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'

import { Avatar, Button, Dialog, TextField } from '@/shared/components'
import { assignableRoles, roleLabels } from '@/shared/types/boardRole'
import type { BoardRole } from '@/shared/types/boardRole'

import type { BoardMember, ShareLink } from '../../services/boardsService'
import { ShareStore } from '../../store/ShareStore'

import {
  ErrorText,
  Grow,
  Hint,
  InviteForm,
  List,
  Primary,
  RoleSelect,
  Row,
  RowText,
  Secondary,
  Section,
  SectionTitle,
  TextButton,
} from './ShareDialog.styles'

type ShareDialogProps = {
  boardId: string
  onClose: () => void
}

const buildLinkUrl = (boardId: string, token: string) =>
  `${window.location.origin}/board/${boardId}?share=${token}`

export const ShareDialog = observer((props: ShareDialogProps) => {
  const { boardId, onClose } = props

  const [store] = useState(() => new ShareStore(boardId))
  const [email, setEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<BoardRole>('EDITOR')
  const [linkRole, setLinkRole] = useState<BoardRole>('VIEWER')
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null)

  useEffect(() => {
    void store.load()
  }, [store])

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value)
  }

  const handleInvite = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const added = await store.addMember(email.trim(), inviteRole)

    if (added) {
      setEmail('')
    }
  }

  const handleCopy = async (link: ShareLink) => {
    await navigator.clipboard.writeText(buildLinkUrl(boardId, link.token))

    setCopiedLinkId(link.id)
  }

  const renderRoleOptions = () =>
    assignableRoles.map((role) => (
      <option key={role} value={role}>
        {roleLabels[role]}
      </option>
    ))

  const renderInviteForm = () => (
    <InviteForm onSubmit={handleInvite}>
      <Grow>
        <TextField
          label="Invite by email"
          type="email"
          value={email}
          onChange={handleEmailChange}
          placeholder="teammate@example.com"
          required
        />
      </Grow>
      <RoleSelect
        aria-label="Role for the invited member"
        value={inviteRole}
        onChange={(event) => setInviteRole(event.target.value as BoardRole)}
      >
        {renderRoleOptions()}
      </RoleSelect>
      <Button type="submit">Invite</Button>
    </InviteForm>
  )

  const renderMemberControls = (member: BoardMember) => {
    if (member.role === 'OWNER') {
      return <Secondary>{roleLabels.OWNER}</Secondary>
    }

    return (
      <>
        <RoleSelect
          aria-label={`Role for ${member.name}`}
          value={member.role}
          onChange={(event) => void store.updateMember(member.id, event.target.value as BoardRole)}
        >
          {renderRoleOptions()}
        </RoleSelect>
        <TextButton type="button" onClick={() => void store.removeMember(member.id)}>
          Remove
        </TextButton>
      </>
    )
  }

  const renderMember = (member: BoardMember) => (
    <Row key={member.id}>
      <Avatar name={member.name} color={member.cursorColor} />
      <RowText>
        <Primary>{member.name}</Primary>
        <Secondary>{member.email}</Secondary>
      </RowText>
      {renderMemberControls(member)}
    </Row>
  )

  const renderMembers = () => (
    <Section>
      <SectionTitle>Members</SectionTitle>
      {renderInviteForm()}
      <Hint>Members need a Mirro account before they can be invited.</Hint>
      <List>{store.members.map(renderMember)}</List>
    </Section>
  )

  const renderLink = (link: ShareLink) => (
    <Row key={link.id}>
      <RowText>
        <Primary>{roleLabels[link.role]} link</Primary>
        <Secondary>{buildLinkUrl(boardId, link.token)}</Secondary>
      </RowText>
      <TextButton type="button" onClick={() => void handleCopy(link)}>
        {copiedLinkId === link.id ? 'Copied' : 'Copy'}
      </TextButton>
      <TextButton type="button" onClick={() => void store.removeLink(link.id)}>
        Revoke
      </TextButton>
    </Row>
  )

  const renderLinks = () => (
    <Section>
      <SectionTitle>Share links</SectionTitle>
      <InviteForm as="div">
        <RoleSelect
          aria-label="Role granted by the link"
          value={linkRole}
          onChange={(event) => setLinkRole(event.target.value as BoardRole)}
        >
          {renderRoleOptions()}
        </RoleSelect>
        <Button variant="outline" onClick={() => void store.createLink(linkRole)}>
          Create link
        </Button>
      </InviteForm>
      <Hint>Anyone with a link can view. Editing or commenting through a link needs a signed-in account.</Hint>
      <List>{store.links.map(renderLink)}</List>
    </Section>
  )

  const renderError = () => {
    if (!store.error) {
      return null
    }

    return <ErrorText role="alert">{store.error}</ErrorText>
  }

  return (
    <Dialog title="Share board" onClose={onClose}>
      {renderError()}
      {renderMembers()}
      {renderLinks()}
    </Dialog>
  )
})
