import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'

import { Avatar, Button, Dialog, TextField } from '@/shared/components'
import { assignableRoles, roleLabels } from '@/shared/types/boardRole'
import type { BoardRole } from '@/shared/types/boardRole'

import type { AccessRequest, BoardMember } from '../../services/boardsService'
import { ShareStore } from '../../store/ShareStore'

import {
  Choice,
  ChoiceText,
  Count,
  ErrorText,
  Grow,
  Hint,
  InviteForm,
  LinkField,
  LinkRow,
  List,
  Primary,
  RequestActions,
  RequestCard,
  RequestHead,
  RequestList,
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
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    void store.load()
  }, [store])

  const { viewLink } = store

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

  const handleCopy = async () => {
    if (!viewLink) {
      return
    }

    await navigator.clipboard.writeText(buildLinkUrl(boardId, viewLink.token))

    setIsCopied(true)
  }

  const renderRoleOptions = () =>
    assignableRoles.map((role) => (
      <option key={role} value={role}>
        {roleLabels[role]}
      </option>
    ))

  const renderInvite = () => (
    <Section>
      <SectionTitle>Invite people</SectionTitle>
      <InviteForm onSubmit={handleInvite}>
        <Grow>
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={handleEmailChange}
            placeholder="teammate@example.com"
            required
          />
        </Grow>
        <RoleSelect
          aria-label="Role for the invited person"
          value={inviteRole}
          onChange={(event) => setInviteRole(event.target.value as BoardRole)}
        >
          {renderRoleOptions()}
        </RoleSelect>
        <Button type="submit">Invite</Button>
      </InviteForm>
      <Hint>Only people you invite or approve can edit. They need a Mirro account.</Hint>
    </Section>
  )

  const renderRequest = (request: AccessRequest) => (
    <RequestCard key={request.user.id}>
      <RequestHead>
        <Avatar name={request.user.name} color={request.user.cursorColor} />
        <RowText>
          <Primary>{request.user.name}</Primary>
          <Secondary>{request.user.email}</Secondary>
        </RowText>
      </RequestHead>
      {request.message ? <Hint>{request.message}</Hint> : null}
      <RequestActions>
        <Button onClick={() => void store.approveRequest(request.user.id, 'EDITOR')}>
          Allow editing
        </Button>
        <Button
          variant="outline"
          onClick={() => void store.approveRequest(request.user.id, 'VIEWER')}
        >
          Allow viewing
        </Button>
        <TextButton type="button" onClick={() => void store.declineRequest(request.user.id)}>
          Decline
        </TextButton>
      </RequestActions>
    </RequestCard>
  )

  const renderRequests = () => {
    if (store.requests.length === 0) {
      return null
    }

    return (
      <Section>
        <SectionTitle>
          Access requests
          <Count>{store.requests.length}</Count>
        </SectionTitle>
        <RequestList>{store.requests.map(renderRequest)}</RequestList>
      </Section>
    )
  }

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
      <SectionTitle>People with access</SectionTitle>
      <List>{store.members.map(renderMember)}</List>
    </Section>
  )

  const renderLinkRow = () => {
    if (!viewLink) {
      return null
    }

    return (
      <LinkRow>
        <LinkField aria-label="Board link" readOnly value={buildLinkUrl(boardId, viewLink.token)} />
        <Button variant="outline" onClick={() => void handleCopy()}>
          {isCopied ? 'Copied' : 'Copy link'}
        </Button>
      </LinkRow>
    )
  }

  const renderLink = () => (
    <Section>
      <SectionTitle>The link</SectionTitle>
      <Choice $active={!viewLink}>
        <input
          type="radio"
          name="link-access"
          checked={!viewLink}
          onChange={() => void store.closeLink()}
        />
        <ChoiceText>
          <Primary>Only people I invite</Primary>
          <Hint>Anyone else is blocked and can ask for access.</Hint>
        </ChoiceText>
      </Choice>
      <Choice $active={Boolean(viewLink)}>
        <input
          type="radio"
          name="link-access"
          checked={Boolean(viewLink)}
          onChange={() => void store.openLink()}
        />
        <ChoiceText>
          <Primary>Anyone with the link can view</Primary>
          <Hint>No sign-in needed to look. Editing still needs an invite.</Hint>
        </ChoiceText>
      </Choice>
      {renderLinkRow()}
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
      {renderInvite()}
      {renderRequests()}
      {renderMembers()}
      {renderLink()}
    </Dialog>
  )
})
