var abp = abp || {}
  ; (function () {
    if (typeof signalR === "undefined") {
      abp.log && abp.log.debug && abp.log.debug("SignalR is not defined!")
      return
    }

    var RECONNECT_DELAYS = [0, 2000, 5000, 10000, 30000]
    var REBUILD_DELAY = 5000
    var MAX_REBUILD_ATTEMPTS = 5
    // Connection song duoc qua nguong nay coi la on dinh -> cap lai luot rebuild.
    var STABLE_CONNECTION_MS = 60000

    function attachConnectionLogging(connection, type) {
      connection.onreconnecting(function (error) {
        abp.log.debug(type + ": Reconnecting... " + (error ? error.message : ""))
      })

      connection.onreconnected(function (connectionId) {
        abp.log.debug(type + ": Reconnected. connectionId=" + connectionId)
      })

      connection.onclose(function (error) {
        abp.log.debug(
          type + ": Connection closed permanently. " + (error ? error.message : "")
        )
      })
    }

    // onclose = da het luot auto-reconnect. Dung connection moi de lay lai token
    // tu cookie, thay vi tai dung object connection cu (URL con token cu).
    // Co _rebuilding chong goi long nhau, so lan thu huu han de khong lap vo han.
    function rebuildWithFreshToken(hub, type) {
      if (hub._rebuilding) {
        return
      }
      // Chi cap lai luot khi connection vua roi da song du lau. Neu no lien tuc
      // len roi chet ngay thi bo dem tiep tuc cong don va se dung lai.
      if (hub._connectedAt && Date.now() - hub._connectedAt > STABLE_CONNECTION_MS) {
        hub._rebuildAttempts = 0
      }
      if ((hub._rebuildAttempts || 0) >= MAX_REBUILD_ATTEMPTS) {
        abp.log.debug(
          type + ": Gave up after " + MAX_REBUILD_ATTEMPTS +
          " attempts. Reload the page to retry."
        )
        return
      }

      hub._rebuilding = true
      hub._rebuildAttempts = (hub._rebuildAttempts || 0) + 1

      setTimeout(function () {
        hub._rebuilding = false
        hub.hubs.common = undefined
        abp.log.debug(
          type + ": Rebuilding connection with a fresh token (attempt " +
          hub._rebuildAttempts + "/" + MAX_REBUILD_ATTEMPTS + ")"
        )
        hub.connect()
      }, REBUILD_DELAY)
    }

    // ====== START CONNECTION GENERIC FUNCTION ======
    function startConnection(
      { url, remoteServiceBaseUrl, qs, autoReconnect },
      configureConnection,
      type
    ) {
      if (remoteServiceBaseUrl) {
        url = remoteServiceBaseUrl + url
      }
      if (qs) {
        url += (url.indexOf("?") === -1 ? "?" : "&") + qs
      }

      abp.log.debug(type + ": Starting connection (WebSockets, skipNegotiation)")

      var builder = new signalR.HubConnectionBuilder().withUrl(url, {
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets,
      })

      if (autoReconnect !== false) {
        builder = builder.withAutomaticReconnect(RECONNECT_DELAYS)
      }

      var connection = builder.build()

      attachConnectionLogging(connection, type)

      if (typeof configureConnection === "function") {
        configureConnection(connection)
      }

      return connection
        .start()
        .then(function () {
          return connection
        })
        .catch(function (error) {
          abp.log.debug(type + ": Cannot start the connection. " + error.message)
          return Promise.reject(error)
        })
    }

    // ====== SIGNALR CONFIGURATION ======
    abp.signalr = abp.signalr || {}
    abp.signalr.hubs = abp.signalr.hubs || {}
    abp.signalr.autoConnect = abp.signalr.autoConnect !== undefined ? abp.signalr.autoConnect : true

    function configureSignalRConnection(connection) {
      abp.signalr.hubs.common = connection
      if (connection._abpEventsRegistered) return
      connection._abpEventsRegistered = true

      connection.on("getNotification", function (notification) {
        abp.event.trigger("abp.notifications.received", notification)
      })

      // Dang ky lai online client voi ABP sau moi lan reconnect.
      connection.onreconnected(function () {
        connection.invoke("register").then(function () {
          abp.log.debug("SignalR: Re-registered after reconnect")
        })
      })

      connection.onclose(function () {
        rebuildWithFreshToken(abp.signalr, "SignalR")
      })
    }

    abp.signalr.connect = function () {
      const url = abp.signalr.url || abp.appPath + "signalr"

      startConnection(
        {
          url,
          remoteServiceBaseUrl: abp.signalr.remoteServiceBaseUrl,
          qs: abp.signalr.getQs ? abp.signalr.getQs() : abp.signalr.qs,
          autoReconnect: abp.signalr.autoReconnect,
        },
        configureSignalRConnection,
        "SignalR"
      )
        .then((connection) => {
          abp.signalr._connectedAt = Date.now()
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
    abp.booking.autoConnect = abp.booking.autoConnect !== undefined ? abp.booking.autoConnect : false

    function configureBookingConnection(connection) {
      abp.booking.hubs.common = connection
      if (connection._abpBookingEventsRegistered) return
      connection._abpBookingEventsRegistered = true

      connection.onclose(function () {
        rebuildWithFreshToken(abp.booking, "Booking")
      })

      abp.booking.on = function (eventName, callback) {
        const conn = abp.booking.hubs.common
        if (conn && typeof conn.on === "function") {
          conn.on(eventName, callback)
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
          qs: abp.booking.getQs ? abp.booking.getQs() : abp.booking.qs,
          autoReconnect: abp.booking.autoReconnect,
        },
        configureBookingConnection,
        "Booking"
      )
        .then(() => {
          abp.booking._connectedAt = Date.now()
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
