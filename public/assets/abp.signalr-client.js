var abp = abp || {}
;(function () {
  // Check if SignalR is defined
  if (typeof signalR === "undefined") {
    abp.log && abp.log.debug && abp.log.debug("SignalR is not defined!")
    return
  }

  // ====== COMMON RECONNECT HANDLER ======
  function createReconnectHandler(connection, type) {
    let tries = 1
    let reconnectTime = 5000
    const maxTries = 2

    function increaseReconnectTime(time) {
      return time * 2
    }

    function tryReconnect() {
      if (tries > maxTries) {
        abp.log.debug(`${type}: Max reconnect tries exceeded.`)
        return
      }

      abp.log.debug(
        `${type}: Attempting reconnect #${tries} in ${reconnectTime}ms...`
      )

      const currentTry = tries
      tries += 1

      connection
        .start()
        .then(() => {
          reconnectTime = 5000
          abp.log.debug(`${type}: Reconnected successfully!`)
        })
        .catch(() => {
          reconnectTime = increaseReconnectTime(reconnectTime)
          abp.log.debug(
            `${type}: Reconnect try #${currentTry} failed, will retry in ${reconnectTime}ms...`
          )
          setTimeout(tryReconnect, reconnectTime)
        })
    }

    connection.onclose((e) => {
      if (e) {
        abp.log.debug(`${type}: Connection closed with error: ${e}`)
      } else {
        abp.log.debug(`${type}: Disconnected`)
      }

      if (!connection._autoReconnect) {
        return
      }

      tryReconnect()
    })
  }

  // ====== START CONNECTION GENERIC FUNCTION ======
  function startConnection(
    { url, remoteServiceBaseUrl, qs },
    configureConnection,
    type
  ) {
    if (remoteServiceBaseUrl) {
      url = remoteServiceBaseUrl + url
    }
    if (qs) {
      url += (url.indexOf("?") === -1 ? "?" : "&") + qs
    }

    return (function start(transport) {
      abp.log.debug(
        `${type}: Starting connection using ${signalR.HttpTransportType[transport]} transport`
      )

      var connection = new signalR.HubConnectionBuilder()
        .withUrl(url, transport)
        .build()

      if (typeof configureConnection === "function") {
        configureConnection(connection)
      }

      return connection
        .start()
        .then(() => connection)
        .catch((error) => {
          abp.log.debug(
            `${type}: Cannot start the connection using ${signalR.HttpTransportType[transport]} transport. ${error.message}`
          )

          if (transport !== signalR.HttpTransportType.WebSockets) {
            return start(transport + 1)
          }

          return Promise.reject(error)
        })
    })(signalR.HttpTransportType.WebSockets)
  }

  // ====== SIGNALR CONFIGURATION ======
  abp.signalr = abp.signalr || {}
  abp.signalr.hubs = abp.signalr.hubs || {}
  abp.signalr.autoConnect =
    abp.signalr.autoConnect !== undefined ? abp.signalr.autoConnect : true
  abp.signalr.autoReconnect =
    abp.signalr.autoReconnect !== undefined ? abp.signalr.autoReconnect : true

  function configureSignalRConnection(connection) {
    abp.signalr.hubs.common = connection
    if (connection._abpEventsRegistered) return
    connection._abpEventsRegistered = true

    connection._autoReconnect = abp.signalr.autoReconnect
    createReconnectHandler(connection, "SignalR")

    connection.on("getNotification", (notification) => {
      abp.event.trigger("abp.notifications.received", notification)
    })
  }

  abp.signalr.connect = function () {
    const url = abp.signalr.url || abp.appPath + "signalr"

    startConnection(
      {
        url,
        remoteServiceBaseUrl: abp.signalr.remoteServiceBaseUrl,
        qs: abp.signalr.qs,
      },
      configureSignalRConnection,
      "Signalr"
    )
      .then((connection) => {
        abp.log.debug("Connected to SignalR server!")
        abp.event.trigger("abp.signalr.connected")

        connection.invoke("register").then(() => {
          abp.log.debug("Registered to the SignalR server!")
        })
      })
      .catch((error) => {
        abp.log.debug(error.message)
      })
  }

  if (abp.signalr.autoConnect && !abp.signalr.hubs.common) {
    abp.signalr.connect()
  }

  // ====== BOOKING CONFIGURATION ======
  abp.booking = abp.booking || {}
  abp.booking.hubs = abp.booking.hubs || {}
  abp.booking.autoConnect =
    abp.booking.autoConnect !== undefined ? abp.booking.autoConnect : false
  abp.booking.autoReconnect =
    abp.booking.autoReconnect !== undefined ? abp.booking.autoReconnect : true

  function configureBookingConnection(connection) {
    abp.booking.hubs.common = connection
    if (connection._abpBookingEventsRegistered) return
    connection._abpBookingEventsRegistered = true

    connection._autoReconnect = abp.booking.autoReconnect
    createReconnectHandler(connection, "Booking")
    abp.booking.on = function (eventName, callback) {
      const connection = abp.booking.hubs.common
      if (connection && typeof connection.on === "function") {
        connection.on(eventName, callback)
      } else {
        abp.log.debug("Booking connection is not ready.")
      }
    }
  }

  abp.booking.connect = function () {
    const url = abp.booking.url || abp.appPath + "booking-signalr"

    startConnection(
      {
        url,
        remoteServiceBaseUrl: abp.booking.remoteServiceBaseUrl,
        qs: abp.booking.qs,
      },
      configureBookingConnection,
      "Booking"
    )
      .then(() => {
        abp.log.debug("Connected to Booking SignalR server!")
        abp.event.trigger("abp.booking.connected")
      })
      .catch((error) => {
        abp.log.debug(error.message)
      })
  }

  if (abp.booking.autoConnect && !abp.booking.hubs.common) {
    abp.booking.connect()
  }
})()
