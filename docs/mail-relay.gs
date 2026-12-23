function doPost(event) {
  const expectedKey = PropertiesService.getScriptProperties().getProperty('MIRRO_KEY')
  const message = JSON.parse(event.postData.contents)

  if (!expectedKey || message.key !== expectedKey) {
    return reply({ ok: false, error: 'wrong key' })
  }

  if (!message.to || !message.subject) {
    return reply({ ok: false, error: 'missing recipient or subject' })
  }

  try {
    MailApp.sendEmail({
      to: message.to,
      subject: message.subject,
      body: message.text || '',
      htmlBody: message.html || undefined,
      name: 'Mirro',
    })

    return reply({ ok: true, remaining: MailApp.getRemainingDailyQuota() })
  } catch (error) {
    return reply({ ok: false, error: String(error) })
  }
}

function doGet() {
  return reply({ ok: true, service: 'Mirro mail relay' })
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON)
}
